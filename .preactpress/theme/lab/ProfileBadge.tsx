import { useState } from "preact/hooks";
import { Button } from "@kamod-ch/ui";
import { badge } from "../../../src/lib/badges";
import { copyText, track } from "../../../src/lib/events";

export function ProfileBadge({ slug }: { slug: string }) {
  const item = badge(slug);
  const [message, setMessage] = useState("");
  async function copy() {
    const ok = await copyText(item.markdown, () => track("badge_copy", "profile"));
    setMessage(ok ? "Markdown copied" : "Clipboard unavailable. Select the Markdown below.");
  }
  return (
    <section class="ph-lab ph-profile-badge" aria-label="README badge">
      <div class="ph-actions">
        <img src={item.path} alt={item.label} width="148" height="24" loading="lazy" />
        <Button size="sm" variant="outline" onClick={copy}>
          Copy README badge
        </Button>
        <a href="/methodology/#readme-badges">Methodology</a>
        <span role="status">{message}</span>
      </div>
      <details>
        <summary>Badge Markdown</summary>
        <code>{item.markdown}</code>
      </details>
    </section>
  );
}
