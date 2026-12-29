import issues from "../../docs/marketing/newsletter/issues.json";
import { PREACTHUB_PRODUCTION_URL } from "./site-config";
import { escapeXml } from "./seo";

export interface Issue {
  id: string;
  published: string | null;
  title: string;
  preview: string;
  items: { text: string; path: string }[];
  limit: string;
}
export function publishedIssues(all: Issue[] = issues) {
  const ids = new Set<string>();
  for (const issue of all) {
    if (!/^\d+$/.test(issue.id) || ids.has(issue.id)) throw Error("Invalid or repeated issue ID");
    ids.add(issue.id);
    if (
      issue.published !== null &&
      new Date(issue.published).toISOString().slice(0, 10) !== issue.published
    )
      throw Error("Invalid publication date");
    if (issue.items.some((item) => !/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*\/$/.test(item.path)))
      throw Error("Invalid note link");
  }
  return all
    .filter((i) => i.published !== null)
    .sort((a, b) => b.published!.localeCompare(a.published!));
}

export function rss(base: string, all: Issue[] = issues) {
  const archive = escapeXml(base + "/notes/");
  const items = publishedIssues(all).map((issue) => {
    const url = archive + "#issue-" + issue.id;
    const body = [
      issue.preview,
      ...issue.items.map((item) => item.text + " " + base + item.path),
      issue.limit,
    ].join("\n\n");
    return `<item><title>${escapeXml(issue.title)}</title><link>${url}</link>
<guid isPermaLink="false">preacthub-notes-${issue.id}</guid>
<pubDate>${new Date(issue.published!).toUTCString()}</pubDate>
<description>${escapeXml(body)}</description></item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Preact compatibility notes</title>
<link>${archive}</link><description>Monthly Preact integration checks and examples.</description>
${items.join("\n")}
</channel></rss>\n`;
}

export function email(issue: Issue) {
  return (
    [
      `# Draft · ${issue.id} · hold until approval and public link checks`,
      "Subject — " + issue.title,
      "Preview — " + issue.preview,
      "This month on PreactHub",
      ...issue.items.map((i) => i.text + " " + PREACTHUB_PRODUCTION_URL + i.path),
      issue.limit,
      "Read the archive at " + PREACTHUB_PRODUCTION_URL + "/notes/",
    ].join("\n\n") + "\n"
  );
}
