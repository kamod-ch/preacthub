/** @jsxImportSource preact */
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@kamod-ch/ui/dialog";

export function Kamod({ onStart }: { onStart?: () => void }) {
  return (
    <Dialog
      onOpenChange={(open) => {
        if (open) onStart?.();
      }}
    >
      <DialogTrigger>Open Kamod dialog</DialogTrigger>
      <DialogContent class="ph-modal" showCloseButton={false}>
        <DialogTitle>Discard changes?</DialogTitle>
        <DialogDescription>This is a demo. No data will change.</DialogDescription>
        <DialogClose>Cancel</DialogClose>
      </DialogContent>
    </Dialog>
  );
}
