# Where keyboard focus lands in three Preact dialog implementations

**Local draft. Hold until direct public navigation and all examples work.**

https://preacthub.com/guides/preact-dialog/

First comment

I maintain PreactHub and work on Kamod UI. The comparison uses a single Cancel action in a native dialog, Kamod UI and Radix Dialog via preact/compat. I checked the active element after opening, Escape and keyboard activation of Cancel in headless Firefox 157. The initial target differed. The panel received focus in Kamod, while Cancel received focus in the other two. All three returned focus to the trigger. The native example sets return focus explicitly. The Radix example is client-only. There’s no screen-reader test, nested modal or shadcn/ui wrapper in this exercise.
