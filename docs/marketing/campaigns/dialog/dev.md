# Where does keyboard focus land when a Preact dialog opens?

**Local draft. Hold until the public example and links pass a manual check.**

I put three versions of a discard prompt on one Preact page. With the keyboard, two versions landed directly on Cancel. The third opened with focus on the dialog panel. That small difference changes what happens when someone presses Enter twice. It was also easy to miss while testing with a mouse.

I maintain PreactHub and work on Kamod UI, one of the kits in the comparison. I wanted a test anyone could repeat with the same text and a harmless action. The prompt asks whether to discard changes. There is no destructive button, no form data and no request to a server.

## Start with the browser

The first version uses a native dialog. Here is the essential part of the Preact component, with the demo event callback omitted.

~~~tsx
import { useRef } from "preact/hooks";

export function Prompt() {
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDialogElement>(null);
  return <>
    <button ref={trigger} onClick={() => panel.current?.showModal()}>
      Open native dialog
    </button>
    <dialog ref={panel} aria-labelledby="prompt-title"
      onClose={() => trigger.current?.focus()}>
      <h2 id="prompt-title">Discard changes?</h2>
      <form method="dialog"><button>Cancel</button></form>
    </dialog>
  </>;
}
~~~

The form gives the button a way to close the dialog. The close handler explicitly focuses the trigger. That line matters when interpreting the result. This example measures the behavior of the code you see, including our handler.

## Run the same two paths

I used Preact 11.3.0 and headless Firefox 157.0. For each trigger, the test focused the button and pressed Enter. It checked whether the active element was inside the dialog, recorded its tag and pressed Escape. After the dialog closed, the test compared the active element to the original trigger.

Then it opened the dialog again. This time it moved to Cancel if necessary and pressed Enter. The check for focus returning to the original trigger stayed the same.

The native example and Radix Dialog 1.1.15 through preact/compat put focus on Cancel. Kamod UI 2.2.0 put it on the panel. One Tab reached Cancel in the Kamod example. All three returned focus on both closing paths. I would pick the initial target based on the actual content. A longer explanation may deserve attention before the first button.

## One migration detail

The React type declarations rejected Preact children in the Radix fixture. I adapted the children type locally for the eight parts in this example. The existing Preact preset handled the runtime imports. The Radix trial loads on the client, so the page only renders a placeholder for it on the server.

This exercise leaves important questions open. What if the trigger disappears after a successful action? Does a screen reader announce the right text? What happens with nested overlays or another browser engine? The result also says little about a particular shadcn/ui wrapper with its own styles and behavior.

[Run the three prompts and inspect the source](https://preacthub.com/guides/preact-dialog/?utm_source=dev&utm_medium=community&utm_campaign=preact_dialog). If you reproduce a different focus target, please include the browser version and the key sequence.
