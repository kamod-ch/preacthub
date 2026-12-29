/** @jsxImportSource preact */
import { useEffect, useErrorBoundary, useRef, useState } from "preact/hooks";
import { track } from "../../../src/lib/events";
import { Native } from "./Native";
import { Kamod } from "./Kamod";

function CompatTrial({ onStart }: { onStart: () => void }) {
  const [module, setModule] = useState<typeof import("./Radix")>();
  const [failed, setFailed] = useState(false);
  const [error] = useErrorBoundary();
  useEffect(() => {
    let active = true;
    void import("./Radix")
      .then((m) => {
        if (active) setModule(m);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);
  if (error || failed) return <p role="alert">Radix could not run here. Try the native dialog.</p>;
  return module ? (
    <module.Radix onStart={onStart} />
  ) : (
    <span>Radix trial requires JavaScript.</span>
  );
}

export default function Dialogs() {
  const started = useRef(new Set<string>());
  function first(name: "native" | "kamod" | "radix") {
    if (started.current.has(name)) return;
    started.current.add(name);
    track("demo_start", name);
  }
  return (
    <div class="ph-task-grid">
      <section>
        <h2>Native HTML</h2>
        <p>Use the browser’s modal behavior for a simple prompt.</p>
        <Native onStart={() => first("native")} />
      </section>
      <section>
        <h2>Kamod UI</h2>
        <p>Use composable controls if you already ship the kit.</p>
        <Kamod onStart={() => first("kamod")} />
      </section>
      <section>
        <h2>Radix Dialog</h2>
        <p>Test a React primitive before migrating an existing component.</p>
        <CompatTrial onStart={() => first("radix")} />
      </section>
    </div>
  );
}
