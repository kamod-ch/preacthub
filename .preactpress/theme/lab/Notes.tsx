import type { Issue } from "../../../src/lib/notes-node";
import { track } from "../../../src/lib/events";

export function NotesLinks({ from }: { from: "footer" | "comparison" | "archive" }) {
  return (
    <>
      {from !== "archive" && (
        <>
          <a href="/notes/">Compatibility notes</a> ·{" "}
        </>
      )}
      <a
        href="/notes/rss.xml"
        target="_blank"
        rel="noopener"
        onClick={() => track("feed_open", from)}
      >
        RSS feed
      </a>
    </>
  );
}

export function Archive({ issues }: { issues: Issue[] }) {
  return (
    <section class="ph-prose">
      <NotesLinks from="archive" />
      {issues.length === 0 && <p>The first issue is in review. The feed is ready to follow.</p>}
      {issues.map((issue) => (
        <article id={"issue-" + issue.id} key={issue.id}>
          <h2>
            {issue.id} · {issue.title}
          </h2>
          <time>{issue.published}</time>
          <p>{issue.preview}</p>
          <ul>
            {issue.items.map((i) => (
              <li key={i.path}>
                <a href={i.path}>{i.text}</a>
              </li>
            ))}
          </ul>
          <p>{issue.limit}</p>
        </article>
      ))}
    </section>
  );
}
