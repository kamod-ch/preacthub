/** @jsxImportSource preact */
import * as primitive from "@radix-ui/react-dialog";
import type { ComponentChildren, ComponentType } from "preact";

// The preset maps React to compat at runtime. Bridge only this fixture's children.
type Parts = Pick<
  typeof primitive,
  "Root" | "Trigger" | "Portal" | "Overlay" | "Content" | "Title" | "Description" | "Close"
>;
const Dialog = primitive as unknown as {
  [K in keyof Parts]: ComponentType<
    Omit<Parameters<Parts[K]>[0], "children"> & {
      children?: ComponentChildren;
    }
  >;
};

export function Radix({ onStart }: { onStart?: () => void }) {
  return (
    <Dialog.Root
      onOpenChange={(open: boolean) => {
        if (open) onStart?.();
      }}
    >
      <Dialog.Trigger>Open Radix dialog</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="ph-scrim" />
        <Dialog.Content className="ph-modal">
          <Dialog.Title>Discard changes?</Dialog.Title>
          <Dialog.Description>This is a demo. No data will change.</Dialog.Description>
          <Dialog.Close>Cancel</Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
