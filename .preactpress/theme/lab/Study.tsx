import { NotesLinks } from "../lab/Notes";
export function Study() {
  return (
    <section class="ph-prose">
      <h2>What we checked on 29 December 2026</h2>
      <p>
        Preact 11.3.0 with PreactPress 3.3.3. Native HTML and @kamod-ch/ui 2.2.0 render closed on
        the server. The @radix-ui/react-dialog 1.1.15 experiment loads on the client through the
        existing Preact preset. Its server output is a placeholder.
      </p>
      <p>
        In Firefox 157.0, Enter opened all three. Native and Radix focused Cancel. Kamod focused the
        panel, so we pressed Tab to reach Cancel. Both Escape and activating Cancel returned focus
        to the trigger for each example. This is one keyboard flow in a headless browser. Focus
        trapping, screen readers and other browsers remain unverified.
      </p>
      <p>
        The <a href="/libraries/radix-ui/">Radix profile</a> covers Slot. This experiment uses
        Dialog. Neither proves compatibility for shadcn/ui, its generated wrappers, styles or
        dependencies.
      </p>
      <h2>Moving a React dialog to Preact</h2>
      <p>
        Keep the Radix body above. In this fixture the React types rejected Preact children
        (TS2322). The local adapter in Radix.tsx changes the children type on just the eight parts
        we use. It does not change runtime behavior. First isolate the component in a small entry.
        Replace the React mount with Preact and make sure the bundler resolves React imports inside
        the primitive through preact/compat.
      </p>
      <pre>
        <code>{`// Before · React entry (illustrative)
import { createRoot } from "react-dom/client";
createRoot(document.getElementById("app")!).render(<Radix />);`}</code>
      </pre>
      <pre>
        <code>{`// After · Preact entry, with the Preact Vite preset
import { render } from "preact";
render(<Radix />, document.getElementById("app")!);`}</code>
      </pre>
      <p>
        Use a fresh mount for this experiment. A server-rendered app also needs a hydration test.
        Check portal styles, nested overlays and focus when the trigger disappears. If your prompt
        has only one action, try the native version before carrying those dependencies over.
      </p>
      <p>
        <a href="/tools/preact-compatibility-checker/">Check your package.json locally</a> ·{" "}
        <a href="/libraries/ui/">Browse UI kits</a> ·{" "}
        <a href="/libraries/kamod-ui/">Kamod UI profile</a>
      </p>
      <p>PreactHub and Kamod UI share a maintainer.</p>
      <NotesLinks from="comparison" />
    </section>
  );
}
