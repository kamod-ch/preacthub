# Question for the Radix Dialog maintainers

**Unsent local draft. Hold until the public link passes.**

Hi Radix team,

I maintain PreactHub and work on Kamod UI. I tested @radix-ui/react-dialog 1.1.15 with Preact 11.3.0 through compat. In headless Firefox 157, the only focusable child, Dialog.Close, received focus on opening. Escape returned focus to Dialog.Trigger. The primitive loads client-side.

For this [small reproduction](https://preacthub.com/guides/preact-dialog/), is describing that initial target as an observation of the current default focus behavior accurate? I want to avoid implying a support commitment for Preact or an expectation about a custom onOpenAutoFocus handler.

Thanks, Klaus
