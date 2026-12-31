import { setTimeout as sleep } from "node:timers/promises";
import { repo } from "./core.mjs";

export async function request(url, { token, method = "GET", body, optional = false } = {}) {
  for (let attempt = 0; ; attempt++) {
    const headers = { "User-Agent": "PreactHub-Discovery/1" };
    if (token) headers.Authorization = "Bearer " + token;
    if (body) headers["Content-Type"] = "application/json";
    const r = await fetch(url, {
      method,
      headers,
      redirect: "error",
      signal: AbortSignal.timeout(25000),
      body: body ? JSON.stringify(body) : undefined,
    });
    if (optional && r.status === 404) return null;
    if (r.ok) return r.json();
    if (method === "GET" && (r.status === 429 || r.status >= 500) && attempt < 3) {
      await sleep(2000 * 2 ** attempt);
      continue;
    }
    throw Error(method + " " + new URL(url).pathname + " failed (" + r.status + ")");
  }
}

export const client =
  (token) =>
  (path, method = "GET", body, optional = false) => {
    if (!token) throw Error("Missing GitHub token");
    return request("https://api.github.com/repos/" + repo + "/" + path, {
      token,
      method,
      body,
      optional,
    });
  };

// Write an exact file list to a new commit. Never force updates or execute candidate code.
export async function commit(api, parent, files, message) {
  const base = await api("git/commits/" + parent);
  const tree = Object.entries(files).map(([path, content]) => ({
    path,
    mode: "100644",
    type: "blob",
    content,
  }));
  const next = await api("git/trees", "POST", { base_tree: base.tree.sha, tree });
  return (await api("git/commits", "POST", { message, tree: next.sha, parents: [parent] })).sha;
}

const stateBranch = "automation/preacthub-review-state";
export async function ledger(api, main) {
  const ref = await api("git/ref/heads/" + stateBranch, "GET", undefined, true);
  let head = ref?.object.sha;
  let batches = [];
  if (head) {
    const tree = await api("git/trees/" + (await api("git/commits/" + head)).tree.sha);
    const file = tree.tree.find((x) => x.path === "preacthub-review.json");
    if (!file) throw Error("Ledger missing, refusing to reset history");
    const blob = await api("git/blobs/" + file.sha);
    batches = JSON.parse(Buffer.from(blob.content, "base64").toString("utf8"));
  }
  return {
    batches,
    async save() {
      const sha = await commit(
        api,
        head || main,
        { "preacthub-review.json": JSON.stringify(batches) },
        "Record PreactHub discovery decisions",
      );
      if (!head) await api("git/refs", "POST", { ref: "refs/heads/" + stateBranch, sha });
      else await api("git/refs/heads/" + stateBranch, "PATCH", { sha, force: false });
      head = sha;
    },
  };
}

export async function waitForCI(api, sha, event, pause = sleep) {
  for (let i = 0; i < 45; i++) {
    const { workflow_runs: runs } = await api(
      "actions/workflows/ci.yml/runs?event=" + event + "&head_sha=" + sha,
    );
    const run = runs.find(
      (r) =>
        r.head_sha === sha &&
        r.event === event &&
        r.head_repository?.full_name === repo &&
        (event !== "push" || r.head_branch === "main"),
    );
    if (run?.status === "completed") {
      if (run.conclusion !== "success") throw Error("CI " + run.conclusion + ": " + run.html_url);
      return run;
    }
    await pause(12000);
  }
  throw Error("CI timeout. Inspect GitHub Actions and rerun the original review job.");
}

export async function publish(api, job, files, save, notify, wait = waitForCI) {
  const branch = "discovery/" + job.issue + "-" + job.comment;
  const ref = "git/ref/heads/" + branch;
  if (!job.head) {
    job.head = await commit(api, job.base, files, "Add approved PreactHub entries from #" + job.issue);
    await save();
  }
  if (!job.pr) {
    const existing = await api(ref, "GET", undefined, true);
    if (!existing) await api("git/refs", "POST", { ref: "refs/heads/" + branch, sha: job.head });
    else if (existing.object.sha !== job.head) throw Error("Review branch changed");
    const matches = await api(
      "pulls?state=all&base=main&head=" + encodeURIComponent("kamod-ch:" + branch),
    );
    const pr =
      matches[0] ||
      (await api("pulls", "POST", {
        head: branch,
        base: "main",
        title: "Catalog review #" + job.issue + " · " + job.slugs.length + " entries",
        body:
          "Approved in #" +
          job.issue +
          " by the configured reviewer. Metadata only, no runtime verification.\n\n" +
          job.slugs.map((x) => "- `" + x + "`").join("\n"),
      }));
    job.pr = pr.number;
    await save();
    await notify("Catalog PR #" + job.pr + " created. Waiting for CI.");
  }
  const pull = "pulls/" + job.pr;
  const verify = async () => {
    const pr = await api(pull);
    if (
      pr.head.sha !== job.head ||
      pr.head.repo?.full_name !== repo ||
      pr.base.ref !== "main" ||
      pr.base.repo?.full_name !== repo
    )
      throw Error("Unexpected PR changes. Manual review required.");
    if (!pr.merged && (pr.state !== "open" || pr.base.sha !== job.base || pr.draft))
      throw Error("PR closed, draft or main moved. Resolve manually.");
    return pr;
  };
  let pr = await verify();
  if (!pr.merged) {
    const validation = await wait(api, job.head, "pull_request");
    const checks = await api("actions/runs/" + validation.id + "/jobs");
    if (!checks.jobs.some((j) => j.name === "Lint, test and build" && j.conclusion === "success"))
      throw Error("Required PR check was skipped or missing");
    pr = await verify();
    if (!pr.merged) {
      const result = await api(pull + "/merge", "PUT", { sha: job.head, merge_method: "squash" });
      if (!result.merged) throw Error("Merge blocked by repository rules");
      job.merge = result.sha;
    }
  }
  job.merge ||= pr.merge_commit_sha;
  await save();
  const run = await wait(api, job.merge, "push");
  const { jobs } = await api("actions/runs/" + run.id + "/jobs");
  if (!jobs.some((j) => j.name === "Deploy to all-inkl" && j.conclusion === "success"))
    throw Error("Deployment was not confirmed");
  await notify(
    "Deployed via #" +
      job.pr +
      ".\n\n" +
      job.slugs.map((x) => "- https://preacthub.com/libraries/" + x + "/").join("\n"),
  );
  job.done = true;
  await save();
}
