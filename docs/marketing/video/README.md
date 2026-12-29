# Short production notes

Local preview only. Do not publish before the guide is publicly reachable and reviewed.

Run `node scripts/short.mjs` from the project root. The source is episode.json. The script checks 35–45 seconds, continuous timing, reading speed and line length. It writes the English narration, shot list, SRT and description. Change the source once for the next episode.

The silent 42-second preview uses timed stills captured from our local production build at 450 × 800 CSS pixels and 2× resolution. A gold outline highlights actual focus. The end card and captions are editorial overlays. No external clips, soundtrack or customer data. A continuous screen recording, narration and publication are still open.

## Repeat the capture

1. Build and open /guides/preact-dialog/ locally in Firefox 157.0. Set a 9:16 viewport and light mode. Wait for the Radix trigger. Scroll the three cards below the header.
2. In the capture stylesheet set :focus-visible to a 4px solid gold outline. Use an inset outline on the focused panel. Keep the lower fifth free for captions.
3. Tab to Open native dialog. Press Enter, wait for focus to settle, then press Escape. Hold the highlighted opener. Tab to Open Kamod dialog. Press Enter, pause, press Tab once and press Escape. Follow script.md for timing.
4. Show the guide URL for the last four seconds. Import captions.srt into a 25 fps portrait timeline. Review at phone size, export a silent H.264 preview and verify its duration and absence of audio.

Sources — .preactpress/theme/lab/Native.tsx, Kamod.tsx, scripts/browser-check.mjs and docs/marketing/verification.md. Full example at https://preacthub.com/guides/preact-dialog/ after release.

Approval checklist — Re-run both paths. Verify the initial targets, visible outline, text size, timing, ownership disclosure, clean public link and absence of personal information. Require a separate distribution decision.
