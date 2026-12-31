import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  blocked,
  day,
  decide,
  digest,
  discover,
  draft,
  issueBody,
  ownerId,
  packageInfo,
  repo,
} from "./core.mjs";
import { ledger, publish, waitForCI } from "./github.mjs";

const now = Date.parse("2026-12-29T08:00:00Z");
function pack(name) {
  return {
    name,
    "dist-tags": { latest: "1.0.0" },
    time: { "1.0.0": "2026-12-28" },
    versions: {
      "1.0.0": {
        name,
        description: "Native Preact dialog component",
        types: "dist/index.d.ts",
        peerDependencies: { preact: "^11" },
        repository: "git+https://github.com/sample/" + name.replace("@", "").replace("/", "-") + ".git",
      },
    },
  };
}
const sample = (i) => ({
  ...packageInfo(pack("preact-demo-" + i), now),
  status: "pending",
  score: 87,
  stars: 12,
});
function data(body = "/approve 1 2\n/reject 3\n/later 4") {
  const items = Array.from({ length: 5 }, (_, i) => sample(i + 1));
  const issue = {
    number: 12,
    user: { login: "github-actions[bot]" },
    state: "open",
    body: issueBody(items),
  };
  const comment = { id: 22, user: { id: ownerId }, body };
  return [
    { number: 12, items, hash: digest(issue.body) },
    { action: "created", repository: { full_name: repo }, issue, comment, sender: { id: ownerId } },
    structuredClone({ issue, comment }),
    now,
  ];
}
test("Vienna dates match summer and winter", () => {
  assert.equal(day(new Date("2027-07-01T22:30:00Z")), "2027-07-02");
  assert.equal(day(new Date("2027-01-01T22:30:00Z")), "2027-01-01");
});
test("explicit choices only, later expires, rejected items stay suppressed", () => {
  const input = data();
  const items = decide(...input);
  assert.deepEqual(
    items.map((x) => x.status),
    ["approve", "approve", "reject", "later", "pending"],
  );
  assert.equal(blocked([], items, now).has(items[3]), true);
  assert.equal(blocked([], items, now + 30 * 86400000).has(items[3]), false);
  assert.equal(blocked([], items, now + 300 * 86400000).has(items[2]), true);
  assert.throws(() => decide({ ...input[0], items }, ...input.slice(1)));
});
test("malformed or conflicting batches fail atomically", () => {
  for (const body of [
    "/approve",
    "/approve 1 1",
    "/approve 1\n/reject 1",
    "/approve 0",
    "/approve 6",
    "/approve 2; ls",
    "/approve 2\ntext",
    "/approve all",
    " ",
  ]) {
    const args = data(body);
    assert.throws(() => decide(...args));
    assert(args[0].items.every((x) => x.status === "pending"));
  }
});
test("only original author, new comments, stored body and bound issue", () => {
  for (const change of [
    (e) => e.sender.id++,
    (e) => e.comment.user.id++,
    (e) => (e.action = "edited"),
    (e) => (e.issue.pull_request = {}),
    (e) => e.issue.number++,
    (e) => (e.issue.body += "edit"),
    (e) => (e.repository.full_name = "another/repo"),
  ]) {
    const args = data();
    change(args[1]);
    assert.throws(() => decide(...args));
  }
  for (const change of [
    (c) => (c.issue.body += "edit"),
    (c) => (c.issue.user.login = "fake"),
    (c) => (c.comment.body += "/approve 5"),
    (c) => (c.issue.state = "closed"),
  ]) {
    const args = data();
    change(args[2]);
    assert.throws(() => decide(...args));
  }
});
test("registry input never becomes paths, arbitrary URLs, HTML or a badge", () => {
  for (const text of ["../file", "@x/../demo", "-flag", "evil\nname", "a;id"])
    assert.equal(packageInfo(pack(text), now), undefined);
  const record = pack("@org/use-dialog");
  record.versions["1.0.0"].description = "<script>alert(1)</script> Preact dialog [click](javascript:1)";
  const value = packageInfo(record, now);
  assert.equal(value.slug, "org-use-dialog");
  assert.doesNotMatch(value.description, /[<>[\]]/);
  assert.equal(draft(value).catalogDraft.compatibilityStatus, "unverified");
  delete record.versions["1.0.0"].peerDependencies;
  assert.equal(packageInfo(record, now), undefined);
});
test("daily discovery limits to 15, excludes history, existing, archived and duplicates", async () => {
  const names = Array.from({ length: 24 }, (_, i) => "preact-demo-" + i);
  const results = await discover(
    [{ packageName: names[0] }],
    [sample(1)],
    now,
    async (url) =>
      url.startsWith("/-/")
        ? { objects: names.map((name) => ({ package: { name } })) }
        : pack(url.slice(1)),
    async (project) => ({ full_name: project, archived: project.endsWith("-2"), stargazers_count: 22 }),
  );
  assert.equal(new Set(results.map((x) => x.name)).size, 15);
  assert(results.every((x) => !names.slice(0, 3).includes(x.name)));
});
test("repository importer writes only explicitly approved profiles", () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "review-test-"));
  try {
    const approved = decide(...data()).filter((x) => x.status === "approve");
    fs.writeFileSync(
      path.join(temp, "approved.json"),
      JSON.stringify({ candidates: approved.map(draft) }),
    );
    const args = [path.resolve("scripts/import-library-candidates.mjs"), "--manifest", "approved.json"];
    const dir = path.join(temp, "content/libraries/entries");
    execFileSync(process.execPath, args, { cwd: temp });
    assert.equal(fs.existsSync(dir), false);
    execFileSync(process.execPath, [...args, "--write"], { cwd: temp });
    assert.deepEqual(fs.readdirSync(dir).sort(), ["preact-demo-1.md", "preact-demo-2.md"]);
    assert.match(
      fs.readFileSync(path.join(dir, "preact-demo-1.md"), "utf8"),
      /compatibilityStatus: 'unverified'/,
    );
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});
test("history survives a new process and uses a separate branch", async () => {
  let head, content;
  const api = async (route, method, payload) => {
    if (route.startsWith("git/ref/")) return head ? { object: { sha: head } } : null;
    if (route.startsWith("git/commits/")) return { tree: { sha: "tree" } };
    if (route === "git/trees") {
      content = payload.tree[0].content;
      return { sha: "tree" };
    }
    if (route === "git/commits") return { sha: "commit" };
    if (route === "git/refs") {
      assert.match(payload.ref, /heads\/automation\//);
      head = payload.sha;
      return {};
    }
    if (route === "git/trees/tree") return { tree: [{ path: "preacthub-review.json", sha: "file" }] };
    if (route === "git/blobs/file") return { content: Buffer.from(content).toString("base64") };
    throw Error(route);
  };
  const store = await ledger(api, "main");
  store.batches.push({ number: 5, items: [sample(1)] });
  await store.save();
  assert.deepEqual((await ledger(api, "main")).batches, store.batches);
});
test("a failed CI run blocks merging", async () => {
  await assert.rejects(
    waitForCI(
      async () => ({
        workflow_runs: [
          {
            head_sha: "abc",
            event: "pull_request",
            head_repository: { full_name: repo },
            status: "completed",
            conclusion: "failure",
          },
        ],
      }),
      "abc",
      "pull_request",
    ),
    /failure/,
  );
});
test("publish pins the approved SHA and confirms deployment before reporting", async () => {
  for (const scenario of ["ok", "changed", "deploy-skipped", "ci-failed", "check-skipped"]) {
    const calls = [];
    const job = { issue: 12, comment: 22, pr: 45, head: "approved", base: "main-sha", slugs: ["demo"] };
    const api = async (p, method, payload) => {
      if (p === "pulls/45")
        return {
          state: "open",
          base: { ref: "main", sha: job.base, repo: { full_name: repo } },
          head: { sha: scenario === "changed" ? "new" : "approved", repo: { full_name: repo } },
        };
      if (p.endsWith("/merge")) {
        assert.equal(payload.sha, "approved");
        calls.push("merged");
        return { merged: true, sha: "merge" };
      }
      if (p === "actions/runs/9/jobs")
        return {
          jobs: [
            {
              name: "Lint, test and build",
              conclusion: scenario === "check-skipped" ? "skipped" : "success",
            },
          ],
        };
      if (p.endsWith("/jobs"))
        return {
          jobs: [
            {
              name: "Deploy to all-inkl",
              conclusion: scenario === "deploy-skipped" ? "skipped" : "success",
            },
          ],
        };
      throw Error(p);
    };
    const result = publish(
      api,
      job,
      {},
      async () => {},
      async () => calls.push("notified"),
      async (_, sha, event) => {
        if (scenario === "ci-failed") throw Error("failed");
        calls.push(event);
        return { id: event === "push" ? 10 : 9 };
      },
    );
    if (scenario === "ok") {
      await result;
      assert.deepEqual(calls, ["pull_request", "merged", "push", "notified"]);
      assert(job.done);
    } else {
      await assert.rejects(result);
      assert(!calls.includes("notified"));
      if (scenario !== "deploy-skipped") assert(!calls.includes("merged"));
    }
  }
});
test("the only files passed to the Git tree are the explicit catalog changes", async () => {
  const paths = { "content/index.md": "links", "content/libraries/entries/demo.md": "example" };
  const job = { base: "main-sha", slugs: ["demo"], issue: 123, comment: 456 };
  const api = async (route, method, body) => {
    if (route === "git/commits/main-sha") return { tree: { sha: "base-tree" } };
    if (route === "git/trees") {
      assert.equal(body.base_tree, "base-tree");
      assert.deepEqual(
        body.tree.map((x) => x.path),
        Object.keys(paths),
      );
      return { sha: "new-tree" };
    }
    if (route === "git/commits") return { sha: "approved" };
    if (route === "git/ref/heads/discovery/123-456") return null;
    if (route === "git/refs") {
      assert.equal(body.ref, "refs/heads/discovery/123-456");
      return {};
    }
    if (route.startsWith("pulls?")) return [];
    if (route === "pulls") {
      assert.equal(body.base, "main");
      return { number: 202 };
    }
    if (route === "pulls/202")
      return {
        head: { sha: "newer", repo: { full_name: repo } },
        base: { ref: "main", repo: { full_name: repo } },
      };
    throw Error(route);
  };
  await assert.rejects(
    publish(
      api,
      job,
      paths,
      async () => {},
      async () => {},
    ),
    /Unexpected PR changes/,
  );
  assert.equal(job.head, "approved");
  assert.equal(job.pr, 202);
});
test("empty or weak search results do not create filler", async () => {
  assert.deepEqual(
    await discover(
      [],
      [],
      now,
      async () => ({ objects: [] }),
      async () => assert.fail(),
    ),
    [],
  );
  assert.equal(packageInfo(pack("unused"), now + 731 * 86400000), undefined);
});
