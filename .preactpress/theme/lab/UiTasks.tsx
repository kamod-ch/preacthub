export function UiTasks() {
  return (
    <section class="ph-lab" aria-label="UI tasks">
      <div class="ph-task-grid">
        <section>
          <h2>Choose a UI kit</h2>
          <p>Compare two collections of ready-made controls by component model and setup.</p>
          <a href="/libraries/shoelace/">Shoelace · Web Components</a>
          <a href="/libraries/kamod-ui/">Kamod UI · Preact components</a>
        </section>
        <section>
          <h2>Find icons</h2>
          <p>Start with a Preact binding if you want SVG icons as components.</p>
          <a href="/libraries/lucide-preact/">Lucide Preact</a>
          <a href="/libraries/preact-feather/">Preact Feather</a>
        </section>
        <section>
          <h2>Build a dialog</h2>
          <p>Compare browser behavior, a Preact kit and a React primitive using the same task.</p>
          <a href="/guides/preact-dialog/">Try the dialog examples →</a>
        </section>
      </div>
      <p>
        Only composing CSS classes? Try <a href="/libraries/clsx/">clsx</a> or{" "}
        <a href="/libraries/tailwind-merge/">tailwind-merge</a>. PreactHub and Kamod UI share a
        maintainer. These are editorial examples, listed by task.
      </p>
    </section>
  );
}
