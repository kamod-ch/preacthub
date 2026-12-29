# PreactHub verification record · 29 December 2026

Local changes against d5b0e60. No deployment, campaigns, mail, PRs or ad purchases. Every public URL below refers to a local build target. Check the deployed site separately before any distribution.

## Reproduce

Use Node 24 and pnpm 12.21.0. On a connected machine run the install from README. Then run these commands from the repository root.

~~~sh
pnpm run lint
pnpm run typecheck
pnpm run test
pnpm run validate:catalog
pnpm run check
pnpm run build
node scripts/browser-check.mjs
node scripts/short.mjs
node --import tsx scripts/notes.ts
~~~

The last browser step is optional outside CI. It expects Playwright 1.64.1 and its matching Firefox available locally. It intercepts all routes, reads dist/ and blocks external destinations. For a separate QA install, copy scripts/browser-check.mjs into a temporary folder containing Playwright, install the matching Firefox there, then run that script by absolute path with this checkout as the working directory. It adds no browser package to the website.

## Environment and limitations

Node 24.18.0, pnpm 12.21.0, PreactPress 3.3.3, Preact 11.3.0, preact-render-to-string 6.8.4, @preact/signals 2.12.0, @kamod-ch/ui 2.2.0, @radix-ui/react-dialog 1.1.15, nanostores 1.5.5 and @nanostores/preact 1.1.1. The scoped Kamod identity and ./dialog export match the installed manifest and the [upstream manifest](https://github.com/kamod-ch/kamod-ui/blob/main/packages/core/package.json). The catalog slug is preserved.

The original installation was stale. Registry DNS was unavailable. The run used existing local packages and tagged upstream sources for [Nano Stores](https://github.com/nanostores/nanostores/tree/1.5.5) and [the Preact binding](https://github.com/nanostores/preact/tree/1.1.1). The frozen lockfile passed the offline structure and integrity-field check with the release-age lookup disabled locally. No repository policy change. A fresh registry install, tarball verification and the normal release-age check remain open. pnpm pre-run installation was disabled for these checks. Local tooling included Vitest 5.1.0, TypeScript 7.0.2, oxlint 1.93.0 and Vite 8.3.8. CI should recheck the locked tool versions. Vite warned about extensionless imports under a future config loader and the large main chunk.

The original tsx CLI failed to open its IPC socket. CI scripts now use node --import tsx. Two pre-existing CLI assertions read empty output because spawning with pipes failed under sandbox restrictions. File-backed stdout now runs the same commands and assertions. Chromium failed to start. The results below use Firefox 157.0 headless on Linux, with external fonts and services blocked.

## Checks by task

| Task | Paths and observed result | Manual acceptance |
|---|---|---|
| 00 | README, scripts/catalog-baseline.ts and baseline.md. Five original routes exist. No traffic export. | Compare the inventory against a fresh run and review placeholder classifications. |
| 01 | src/lib/events.ts, site-config.ts, theme links and copy controls. Mock transport only. Off by default. | Deny clipboard access and confirm no success or event. |
| 02 | libraries.ts, library-node.ts, theme-data.ts, seo.ts, scripts/verify-seo.ts. 109 canonical comparisons, up from 56, plus 66 historical reverse aliases. Each of the 175 HTML paths has one correct canonical. | Open /compare/ufbr-vs-preact-router/ and inspect its canonical pointing to /compare/preact-router-vs-ufbr/. |
| 03 | UI tasks, category data, Layout and CSS. Native filter, Next, Back and Reset passed. Light and dark at 375 × 840 had no horizontal overflow after fixing install snippets. | Tab through all five task links, then browse a different category. |
| 04–05 | .preactpress/theme/lab, src/lib/lab-node.ts, Kamod profile, content/guides/preact-dialog.md. See the separate matrix below. | Repeat the two keyboard paths with a screen reader. |
| 06 | campaigns/dialog. Four blocked drafts and a distribution schedule. | Recheck each community’s rules and actual deployed link. |
| 07 | LibraryCompare, DetailHero, Carts. Both stores yielded 0 → 1 → 2 → 1 → 0 using Add Notebook, Add Pencil, Remove Notebook and Reset. Separate SSR runs start empty. Second cart stayed independent in DOM checks. | Open both profiles, follow their cart links and change one cart only. |
| 08–09 | checker.ts, checker-node.ts, Checker and content/tools. 166 indexed rows, 165 distinct names, 12 source URLs, two rows with recorded Preact versions. No approval inferred. | Load the example, switch to a local test file and reset with the network panel open. |
| 10 | badges.ts, ProfileBadge, config buildEnd, methodology. 192 listing SVGs parsed as XML. Firefox clipboard denial and successful mocked write passed. No tested variant. | Paste one badge into a local Markdown preview. |
| 11 | notes-node.ts, Notes, content/notes.md and newsletter. Empty RSS parsed, draft title absent from the full build. XML escaping, date and ID tested on a fixture. | Review subject and links before setting a publication date. |
| 12 | search-topics.md and Study. Only the existing dialog guide was expanded with the migration example. | Check the two mount snippets against your app’s entry point. |
| 13 | video and scripts/short.mjs. Regeneration matched byte for byte. Separate silent preview verified as H.264, 900 × 1600, 42 seconds. | Review captions and focus rings on a phone. |
| 14–15 | paid-search.md and review-90d.md. No launch, no observed business metrics. | Confirm that missing denominators stay open. |

All six local CI commands passed. 112 tests in 19 files, 192 catalog entries, 838 routes checked with zero broken links or orphans. The clean build produced 326 unique sitemap URLs. Every target exists. The local checker, guide, notes, UI and relevant profile links were checked in generated HTML. The three lab entries are separate dynamic chunks. The homepage has no demo preload.

## Dialog matrix

Both paths start with the trigger focused. Press Enter, inspect the active element after opening, then press Escape. Repeat, Tab to Cancel if needed and press Enter. Check that the modal closes and the original trigger receives focus after each path.

| Example | Build | Server output without DOM | Client | Initial focus | Escape / return | Cancel / return |
|---|---|---|---|---|---|---|
| Native HTML | pass | closed dialog | hydrated | Cancel | pass / pass | pass / pass |
| Kamod | pass | trigger, closed | hydrated | panel, Tab to Cancel | pass / pass | pass / pass |
| Radix through compat | pass | placeholder only | mounted on client | Cancel | pass / pass | pass / pass |

To reproduce the initial type issue, import the Radix namespace directly as Dialog in Radix.tsx, remove the local Parts adapter, keep the nested Preact JSX and run typecheck. ReactNode did not accept the Preact elements (TS2322). The adapter changes the children type for this fixture alone. The Preact preset already maps React at runtime. No global aliases added. No native React baseline was executed. The native example explicitly restores focus. No assertion about focus trapping, shadcn/ui, assistive technology or other engines.

## Checker privacy

The first Firefox run exposed automatic prefetch of catalog results via PreactPress viewport observation. The matching profiles and comparisons now navigate on explicit activation. In the repeat run a synthetic scoped name, one documented name, a file read, a successful check, a wait and Reset caused zero requests after page readiness. The sentinel was absent from requests, console messages, page errors, links, URL, cookies and local/session storage. File input and text cleared. Result focus, invalid JSON, example navigation and the JavaScript-disabled explanation passed. Standard site assets can load on arrival. Opt-in telemetry was disabled. Extra checks used jsdom 31.0.1 for isolated DOM behavior, including equal initial server and hydrated cart HTML. No production request was sent.
