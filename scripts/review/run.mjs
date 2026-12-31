import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { blocked, day, decide, digest, discover, draft, issueBody, ownerId, repo } from "./core.mjs";
import { client, ledger, publish, request } from "./github.mjs";
import { loadExistingCatalog } from "../lib/candidate-import-lib.mjs";

const env = process.env;
const event = JSON.parse(fs.readFileSync(env.GITHUB_EVENT_PATH, "utf8"));
if (env.GITHUB_REPOSITORY !== repo || env.GITHUB_REF !== "refs/heads/main")
  throw Error("Only run on upstream main");
const api = client(env.GITHUB_TOKEN);
const now = Date.now();
const entries = loadExistingCatalog(process.cwd());
const base = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const store = await ledger(api, base);
const today = day(new Date(now));
const history = () => store.batches.flatMap((batch) => batch.items);

async function daily() {
  const title = "PreactHub Daily Discovery · " + today;
  let batch = store.batches.find((b) => b.day === today);
  if (batch?.number) return console.log("Already created #" + batch.number);
  if (!batch) {
    const items = await discover(
      entries,
      history(),
      now,
      (p) => request("https://registry.npmjs.org" + p, { optional: p.startsWith("/-/") ? false : true }),
      (project) =>
        request("https://api.github.com/repos/" + project, { token: env.GITHUB_TOKEN, optional: true }),
    );
    batch = { day: today, items, jobs: [], hash: digest(issueBody(items)) };
    store.batches.push(batch);
    await store.save();
  }
  const body = issueBody(batch.items);
  if (digest(body) !== batch.hash) throw Error("Unexpected daily snapshot");
  const recent = await api("issues?state=all&creator=github-actions%5Bbot%5D&per_page=100");
  const existing = recent.find(
    (i) =>
      !i.pull_request && i.title === title && i.body === body && i.user.login === "github-actions[bot]",
  );
  const issue = existing || (await api("issues", "POST", { title, body }));
  batch.number = issue.number;
  await store.save();
  console.log(issue.html_url);
  if (!batch.items.length) await api("issues/" + issue.number, "PATCH", { state: "closed" });
}

function filesFor(selected) {
  const seen = blocked(entries, [], now);
  for (const c of selected) {
    if (seen.has(c)) throw Error("Catalog collision. Check current main.");
    seen.add(c);
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "preacthub-"));
  const manifest = path.join(tmp, "approved.json");
  const child = {
    stdio: "inherit",
    env: { PATH: env.PATH, HOME: env.HOME, CI: "true", PREACTHUB_SITE_URL: "https://preacthub.com" },
  };
  try {
    fs.writeFileSync(manifest, JSON.stringify({ candidates: selected.map(draft) }));
    const args = ["scripts/import-library-candidates.mjs", "--manifest", manifest];
    execFileSync(process.execPath, args, child);
    execFileSync(process.execPath, [...args, "--write"], child);
    for (const script of ["sync:doc-check-links", "validate:catalog", "check", "build"])
      execFileSync("pnpm", ["run", script], child);
    const paths = [
      "content/index.md",
      ...selected.map((c) => "content/libraries/entries/" + c.slug + ".md"),
    ];
    return Object.fromEntries(paths.map((p) => [p, fs.readFileSync(p, "utf8")]));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

async function review() {
  const number = event.issue?.number;
  const batch = store.batches.find((b) => b.number && b.number === number);
  if (!batch || event.sender?.id !== ownerId || event.issue.pull_request) return;
  const issuePath = "issues/" + number;
  const notify = (body) => api(issuePath + "/comments", "POST", { body });
  const id = event.comment.id;
  let job = batch.jobs.find((j) => j.comment === id);
  if (job?.done) return;
  try {
    const current = { issue: await api(issuePath), comment: await api("issues/comments/" + id) };
    if (!job) {
      const items = decide(batch, event, current, now);
      const approved = items.filter((x) => x.comment === id && x.status === "approve");
      if (approved.length && !env.REVIEW_TOKEN)
        throw Error("Configure the review GitHub App or PREACTHUB_REVIEW_TOKEN first");
      job = {
        issue: number,
        comment: id,
        base,
        slugs: approved.map((c) => c.slug),
        bodyHash: digest(event.comment.body),
      };
      batch.items = items;
      batch.jobs.push(job);
      await store.save();
    }
    if (
      digest(current.comment.body) !== job.bodyHash ||
      current.comment.user.id !== ownerId ||
      digest(current.issue.body) !== batch.hash ||
      current.issue.state !== "open"
    )
      throw Error("Review changed");
    const selected = batch.items.filter((c) => c.status === "approve" && c.comment === id);
    const summary = ["approve", "reject", "later", "pending"]
      .map(
        (status) =>
          status + ": " + batch.items.flatMap((x, i) => (x.status === status ? [i + 1] : [])).join(", "),
      )
      .join("\n\n");
    await notify(summary);
    if (selected.length) {
      if (!job.head && job.base !== base) {
        job.base = base;
        await store.save();
      }
      const files = job.head ? {} : filesFor(selected);
      await publish(client(env.REVIEW_TOKEN), job, files, store.save, notify);
    } else {
      job.done = true;
      await store.save();
    }
    if (batch.jobs.every((j) => j.done) && batch.items.every((x) => x.status !== "pending"))
      await api(issuePath, "PATCH", { state: "closed" });
  } catch (error) {
    const url = "https://github.com/" + repo + "/actions/runs/" + env.GITHUB_RUN_ID;
    await notify(
      "Review stopped. [View run](" +
        url +
        "). " +
        (job
          ? "Decisions saved. Check the PR or rerun the original job after fixing the cause."
          : "Check the commands, permissions and snapshot. Use one new comment with pending numbers only."),
    );
    throw error;
  }
}
if (env.GITHUB_EVENT_NAME === "issue_comment") await review();
else if (["schedule", "workflow_dispatch"].includes(env.GITHUB_EVENT_NAME)) await daily();
else throw Error("Unsupported event");
