# What should receive focus first in a short discard dialog?

**Local draft. Hold until the public example works and the community permits this link.**

I maintain PreactHub and work on Kamod UI. I tried a discard prompt with just one Cancel button in Preact 11.3.0. Headless Firefox 157 put focus on Cancel with the native example and Radix through compat. Kamod initially focused the panel. One Tab reached Cancel. Escape returned to the opener in each example.

For a one-sentence prompt, would you deliberately start on the panel or on the safe action? I’m particularly interested in how you test that choice with a screen reader.

[Examples and exact versions](https://preacthub.com/guides/preact-dialog/)
