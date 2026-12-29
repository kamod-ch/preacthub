/** @jsxImportSource preact */
import { useRef } from "preact/hooks";

export function Native({ onStart }: { onStart?: () => void }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        ref={trigger}
        onClick={() => {
          panel.current?.showModal();
          onStart?.();
        }}
      >
        Open native dialog
      </button>
      <dialog
        class="ph-modal"
        ref={panel}
        aria-labelledby="native-title"
        onClose={() => trigger.current?.focus()}
      >
        <h2 id="native-title">Discard changes?</h2>
        <p>This is a demo. No data will change.</p>
        <form method="dialog">
          <button>Cancel</button>
        </form>
      </dialog>
    </>
  );
}
