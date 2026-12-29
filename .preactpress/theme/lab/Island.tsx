import { hydrate, render } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";

export type LabData = {
  html: string;
  examples: { name: string; source: string }[];
} & (
  | { kind: "checker"; index: import("../../../src/lib/checker").IndexEntry[] }
  | { kind: "dialogs" | "carts" }
);

export function Island({ data }: { data: LabData }) {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    let active = true;
    async function mount() {
      if (data.kind === "checker") {
        const { default: Checker } = await import("./Checker");
        if (active) hydrate(<Checker index={data.index} />, el);
      } else {
        const { default: Demo } = await (data.kind === "dialogs"
          ? import("./Dialogs")
          : import("./Carts"));
        if (active) hydrate(<Demo />, el);
      }
    }
    void mount().catch(() => {
      if (active) setFailed(true);
    });
    return () => {
      active = false;
      render(null, el);
    };
  }, [data.kind]);
  return (
    <section class="ph-lab" id="demo" aria-label="Live examples">
      <div ref={ref} dangerouslySetInnerHTML={{ __html: data.html }} />
      {failed && <p role="alert">Could not load the interactive example. Reload to try again.</p>}
      <noscript>
        Enable JavaScript to use the controls. The interactive examples run locally.
      </noscript>
      {data.examples.map(({ name, source }) => (
        <details key={name}>
          <summary>View source · {name}</summary>
          <pre>
            <code>{source}</code>
          </pre>
        </details>
      ))}
    </section>
  );
}
