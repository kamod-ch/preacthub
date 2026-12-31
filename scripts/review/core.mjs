/** Pure review and catalog rules. No remote code or package installation. */
import { createHash } from "node:crypto";

export const ownerId = 8505970; // watzak, not the organization or arbitrary collaborators
export const repo = "kamod-ch/preacthub";
export const digest = (value) => createHash("sha256").update(value).digest("hex");
export const day = (date) => date.toLocaleDateString("sv-SE", { timeZone: "Europe/Vienna" });
const normalized = (s) =>
  String(s || "")
    .trim()
    .toLowerCase();
const validName = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/;
const categories = [
  [/\b(?:chart|graph|visualization|plot)/, "charts"],
  [/\b(?:router|routing|navigation)/, "routing"],
  [/\b(?:forms?\b|validation)/, "forms"],
  [/\b(?:i18n|translat|locale)/, "i18n"],
  [/\b(?:animation|motion|transition)/, "animation"],
  [/\b(?:store|signals?|state management|atom)/, "state-management"],
  [/\b(?:test|mock|assert)/, "testing"],
  [/\b(?:bundler|vite|webpack|babel|rollup)/, "build-tools"],
  [/\b(?:data fetching|graphql|query|fetcher)/, "data-fetching"],
  [/\b(?:ssr|server.side render)/, "ssr"],
  [/\b(?:editor|rich text)/, "editors"],
  [/\b(?:ui|component|button|widget|icon|modal|dialog|carousel)/, "ui"],
];

export function repository(value) {
  const raw = typeof value === "object" ? value?.url : value;
  const match = String(raw || "").match(
    /^(?:(?:git\+)?(?:https?|git|ssh):\/\/(?:git@)?github\.com[/:]|git@github\.com:|github:)([\w-]+)\/([\w.-]+?)(?:\.git)?\/?$/i,
  );
  return match && ![".", ".."].includes(match[2]) ? match[1] + "/" + match[2] : "";
}

export function blocked(entries, history, now) {
  const keys = new Set();
  for (const id of ["submit", ...categories.map((x) => x[1]), "developer-tools"]) keys.add("slug:" + id);
  const add = (name, slug, project) => {
    if (name) keys.add("npm:" + normalized(name));
    if (slug) keys.add("slug:" + normalized(slug));
    if (project) keys.add("repo:" + normalized(project));
  };
  for (const e of entries) add(e.packageName, e.slug, repository(e.repositoryUrl));
  for (const item of history) {
    if (item.status === "later" && now >= item.until) continue;
    add(item.name, item.slug, item.project);
  }
  return {
    has: (x) =>
      keys.has("npm:" + normalized(x.name)) ||
      keys.has("slug:" + normalized(x.slug)) ||
      keys.has("repo:" + normalized(x.project)),
    add: (x) => add(x.name, x.slug, x.project),
  };
}

export function packageInfo(pack, now) {
  const version = pack?.["dist-tags"]?.latest;
  const p = pack?.versions?.[version];
  const published = Date.parse(pack?.time?.[version]);
  if (
    !p ||
    p.deprecated ||
    typeof p.name !== "string" ||
    p.name !== pack.name ||
    p.name.length > 150 ||
    !validName.test(p.name) ||
    p.name.includes("..") ||
    !/^\d+\.\d+\.\d+$/.test(version) ||
    !Number.isFinite(published) ||
    published > now ||
    now - published > 730 * 86400000
  )
    return;
  const project = repository(p.repository);
  if (!project || project.length > 150) return;
  const peer = typeof p.peerDependencies?.preact === "string";
  const direct = typeof p.dependencies?.preact === "string";
  const adapter = p.exports && typeof p.exports === "object" && Object.hasOwn(p.exports, "./preact");
  if (!peer && !direct && !adapter) return;
  const description = String(p.description || "")
    .replace(/https?:\S+/gi, " ")
    .replace(/[^a-zA-Z0-9 .,:+()/-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 165);
  if (description.length < 15) return;
  const slug = p.name.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const category =
    categories.find(([re]) => re.test(normalized(description + " " + p.name)))?.[1] || "developer-tools";
  const types = Boolean(p.types || p.typings);
  const evidence = peer
    ? "peerDependencies.preact"
    : direct
      ? "dependencies.preact"
      : "exports ./preact";
  const rank =
    (peer || adapter ? 50 : 42) +
    (types ? 10 : 0) +
    (now - published < 180 * 86400000 ? 20 : 10) +
    (pack.readme?.length > 600 ? 10 : 0);
  return {
    name: p.name,
    slug,
    version,
    project,
    category,
    description,
    types,
    evidence,
    published: new Date(published).toISOString().slice(0, 10),
    rank,
    esm: p.type === "module" || Boolean(p.module),
    adapter: Boolean(adapter),
  };
}

export async function discover(entries, history, now, npm, github) {
  const seen = blocked(entries, history, now);
  const found = new Map();
  const offset = (Math.floor(now / 86400000) % 10) * 100;
  for (const query of [
    "text=keywords:preact&from=0",
    "text=preact&from=" + offset,
    "text=preact&from=0&popularity=0.1&quality=0.2&maintenance=0.7",
  ]) {
    const page = await npm("/-/v1/search?size=100&" + query);
    for (const { package: p } of page.objects) {
      if (validName.test(p.name) && !p.name.includes("..") && !seen.has({ name: p.name }))
        found.set(p.name, p);
    }
  }
  const shortlist = [];
  const names = [...found.values()].sort(
    (a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0),
  );
  // Rotate through the long tail as well as fresh releases.
  const older = names.splice(40);
  const start = (Math.floor(now / 86400000) * 53) % (older.length || 1);
  names.push(...older.slice(start), ...older.slice(0, start));
  for (const item of names.slice(0, 100)) {
    const record = await npm("/" + item.name.replace("/", "%2f"));
    const candidate = packageInfo(record, now);
    if (candidate && candidate.name === item.name && !seen.has(candidate)) shortlist.push(candidate);
    if (shortlist.length >= 32) break;
  }
  const result = [];
  for (const c of shortlist.sort((a, b) => b.rank - a.rank || a.name.localeCompare(b.name))) {
    if (seen.has(c)) continue;
    const project = await github(c.project);
    if (
      !project ||
      project.disabled ||
      project.archived ||
      normalized(project.full_name) !== normalized(c.project)
    )
      continue;
    const stars = Math.max(0, Number(project.stargazers_count) || 0);
    const score = c.rank + (stars >= 100 ? 10 : stars >= 10 ? 7 : 3);
    if (score < 75) continue;
    seen.add(c);
    result.push({ ...c, score, stars, status: "pending" });
    if (result.length === 15) break;
  }
  return result.sort((a, b) => b.score - a.score);
}

export function issueBody(items) {
  const list = items
    .map((x, i) =>
      [
        "### " +
          (i + 1) +
          ". " +
          (i < 3 ? "★ " : "") +
          "[`" +
          x.name +
          "`](https://www.npmjs.com/package/" +
          x.name +
          ") · " +
          x.score +
          "/100",
        x.description,
        "`" +
          x.category +
          "` · " +
          x.version +
          " (" +
          x.published +
          ") · [GitHub](https://github.com/" +
          x.project +
          ") " +
          x.stars +
          " stars · `" +
          x.evidence +
          "`",
      ].join("\n\n"),
    )
    .join("\n\n");
  return [
    "Only the configured reviewer can decide. Post a **new comment** with one or more lines.",
    "`/approve 1` · `/reject 2` · `/later 3` (30 days). Use spaces for multiple numbers. Omitted items stay pending. An approval starts publication if checks pass.",
    "Selection score only. Package metadata is not a runtime test. Approved entries start as unverified.",
    list || "No new candidates met the criteria today.",
  ].join("\n\n");
}

export function decide(batch, event, current, now) {
  const { issue, comment, sender } = event;
  if (
    event.repository?.full_name !== repo ||
    event.action !== "created" ||
    sender?.id !== ownerId ||
    comment?.user?.id !== ownerId ||
    current.comment?.user?.id !== ownerId ||
    comment.id !== current.comment.id ||
    comment.body !== current.comment.body ||
    issue.pull_request ||
    current.issue.pull_request ||
    current.issue.state !== "open" ||
    current.issue.user?.login !== "github-actions[bot]" ||
    issue.number !== batch.number ||
    current.issue.number !== batch.number ||
    digest(current.issue.body) !== batch.hash ||
    digest(issue.body) !== batch.hash
  )
    throw Error("Reviewer, comment or snapshot mismatch");
  const edits = new Map();
  for (const line of comment.body.trim().split(/\r?\n/)) {
    if (!line.trim()) continue;
    const match = line.trim().match(/^\/(approve|reject|later)((?:[ \t]+[1-9]\d?)+)$/);
    if (!match) throw Error("Invalid review command");
    for (const n of match[2].trim().split(/\s+/).map(Number)) {
      if (edits.has(n) || batch.items[n - 1]?.status !== "pending")
        throw Error("Duplicate, unknown or decided number");
      edits.set(n, match[1]);
    }
  }
  if (!edits.size) throw Error("No decisions");
  return batch.items.map((item, i) => {
    const status = edits.get(i + 1);
    if (!status) return item;
    return {
      ...item,
      status,
      comment: comment.id,
      ...(status === "later" ? { until: now + 30 * 86400000 } : {}),
    };
  });
}

export function draft(c) {
  const { name, slug, description, category, project, evidence, version } = c;
  const url = "https://github.com/" + project;
  const specifier = name + (c.adapter ? "/preact" : "");
  const install = "npm install " + name + "@" + version;
  return {
    packageName: name,
    importDecision: "new",
    priority: 1,
    reportDate: c.published,
    index: 0,
    catalogDraft: {
      name,
      slug,
      category,
      packageName: name,
      shortDescription: description,
      compatibilityStatus: "unverified",
      maintenanceStatus: "unknown",
      ssrSupport: "unknown",
      typescriptSupport: c.types ? "bundled-types" : "unknown",
      esm: c.esm,
      repositoryUrl: url,
      documentationUrl: url + "#readme",
      npmUrl: "https://www.npmjs.com/package/" + name,
      installCommand: install,
      tags: ["preact", category],
      sections: {
        Introduction:
          description +
          "\n\n[Upstream source](" +
          url +
          ") · [Version " +
          version +
          "](https://www.npmjs.com/package/" +
          name +
          "/v/" +
          version +
          ") published " +
          c.published +
          ".",
        Installation: "```bash\n" + install + "\n```",
        "Preact configuration":
          "Version " +
          version +
          " declares `" +
          evidence +
          "`. Check the upstream requirements against your Preact version.",
        Example:
          "Inspect the published entry point in a local test project. This example checks loading only.\n\n```js\nimport * as api from '" +
          specifier +
          "';\nconsole.log(Object.keys(api));\n```",
        "SSR notes": "Server rendering has not been tested for `" + specifier + "`.",
        "Islands notes":
          "Test loading and teardown in a single island before sharing state across roots.",
        "Known limitations":
          "Discovery used package metadata only. Runtime compatibility is unverified.",
        Alternatives: "[Browse other options in this category](/libraries/" + category + "/)",
      },
    },
  };
}
