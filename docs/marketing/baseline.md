# Baseline vom 29.12.2026

Beobachtet im sauberen Checkout d5b0e60f3339449aee44bb74c9a84f8ad14c87f5 vor den Änderungen. Node 24.18.0, pnpm 12.21.0. Die lokale Installation enthielt ältere Pakete als das Lockfile. Der ursprüngliche PreactPress-Build lieferte fünf erreichbare Seiten und den Starttitel „PreactHub | PreactHub“.

| Geprüfter Einstieg | Nächster sinnvoller Klick im Ausgangsstand |
|---|---|
| /libraries/ui/ | UI-Kit im Katalog öffnen |
| /libraries/kamod-ui/ | Quick start prüfen, Paketidentität korrigieren |
| /libraries/nanostores-preact/ | Documentation öffnen |
| /libraries/preact-signals/ | Quick start öffnen |
| /compare/nanostores-preact-vs-preact-signals/ | Profil von Nano Stores Preact öffnen |

## Aus dem geladenen Katalog abgeleitet

192 eindeutige Einträge, davon 159 klassisch in 13 Kategorien und 33 AI in 4 Kategorien. Mehrfachzuordnungen nicht summieren. 122 gerichtete Pfade bilden 109 Paare, davon 13 beidseitig. Die alte Sitemap enthielt 56 Paare. 53 waren nur rückwärts verlinkt. Der Bericht unten benennt sie einzeln sowie alle Profile je Beispielklasse. Die Heuristik prüft das gerenderte Beispiel mit Vorrang für minimalExample. „can be evaluated“ zählt als Platzhalter, sonst zählt vorhandener Code als Kandidat. Das ist kein Ausführungsnachweis. AI-Profile verwenden eigene Abschnitte.

Zur Reproduktion den alten Stand separat auschecken, das Berichtsskript aus diesem Patch übernehmen und im Projektstamm ausführen.

~~~sh
git status --short --branch
git rev-parse HEAD
pnpm install --frozen-lockfile --ignore-scripts
node --import tsx scripts/catalog-baseline.ts
pnpm run build
grep -c '/compare/' dist/sitemap.xml
grep -o '<title>[^<]*' dist/index.html
~~~

## Offene Messung

Keine aggregierten Exporte vorhanden. 80 ist kein bestätigter Ausgangswert. Vorläufige Einstiege sind UI, Kamod UI und der State-Vergleich aufgrund konkreter Folgeaktionen. Die Dialogstudie bleibt eine Hypothese. Für die Zeiträume 01.–28.12.2026 und 03.–30.11.2026 je eine private Kopie der folgenden Kopfzeile außerhalb von Git verwenden. Fehlende Werte leer lassen.

~~~csv
Zeitraum,Seite,Suchanfrage-Gruppe,Impressionen,Klicks,CTR,Position,Sitzungen,Sitzungen mit Nutzaktion,Quelle,Unsicherheit
~~~

## Inventar vor Änderungen

~~~text
preact 159 13
candidate 77 allurereport-web-components, chart-js, cincin-preact, clean-jsdoc-theme-rang, css-hooks-preact, deepgram-agents-widget, dillingerstaffing-strand-ui, echarts, extension-js, floating-ui, formepdf-preact, gridsheet-preact-core, hast-util-to-jsx-runtime, hello-csv, htm, i18next, kamod-ai-audit, klunqlabs-klunq-widget, lingui, longsightgroup-qti3-player-preact, lynx-js-react-signals, mauroandre-velojs, mdx-preact, mixed-signals, monza-editor-preact, motion, nanostores, nanostores-preact, neutron-build-core, nifrajs-web-preact, nxext-preact, oc-template-preact-compiler, oracle-oraclejet-preact, peter-naydenov-visual-controller-for-preact, pracht-test, pracht-vite-plugin, praxis-kit, preact-browser-bundle, preact-console, preact-custom-element, preact-devtools, preact-feather, preact-intlayer, preact-iso, preact-render-to-string, preact-router, preact-signals, preact-testing-library, preact-transitioning, prefresh, preliquify-preact, prosekit-preact, prosemirror-adapter-preact, public-ui-preact, react-aria, react-hook-form, rsbuild-plugin-preact, signaldb-preact, sometic-preact, storybook-preact-vite, swc-plugin-prefresh, swr, tanstack-ai-preact, tanstack-charts, tanstack-preact-store, tanstack-query, tsparticles-preact, tsrx-vite-plugin-preact, tuqulore-inc-eleventy-plugin-preact-island, ufbr, valibot, vitest-browser-preact, wouter-preact, xstate-store-preact, zikojs-preact, zod, zustand
placeholder 82 ag-grid, animejs, apollo-client, ariakit, arktype, astro-preact, axios, class-variance-authority, clsx, d3, daisyui, effector, embla-carousel, felte, final-form, formik, formisch-preact, fresh, graphql-request, gsap, headlessui, heroicons, iconify-icon-react, iconify-json, jotai, kamod-hooks, kamod-icons, kamod-signals, kamod-ui, keen-slider, ky, lit, lucide-preact, mdui, million, nano-jsx, ofetch, panda-css, phosphor-icons, preact, preact-cli, preact-compat, preact-context, preact-custom-scrollbars, preact-habitat, preact-helmet, preact-i18n, preact-jsx-chai, preact-layout, preact-markup, preact-portal, preact-preset-vite, preact-redux, preact-richtextarea, preact-signals-core, preact-transition-group, preacthub, preactpress, radix-ui, redux-zero, shoelace, simplebar, storeon, superstruct, swiper, tabler-icons, tailwind-css, tailwind-merge, tanstack-form, tanstack-query-core, tanstack-table, unistore, unocss, uplot, urql, valtio, vanilla-extract, vest, vite-preact-template, wired-elements, wmr, xstate
absent 0
ai 33 4
candidate 0
placeholder 0
absent 33 anthropic-api, autogen, browser-use, chroma, cohere-api, crawlee, crewai, deepgram-api, elevenlabs-api, exa-api, firecrawl-api, google-gemini, groq-api, lancedb, langfuse, langgraph, litellm, mastra, mistral-api, ollama, openai-agents-sdk, openai-api, playwright, puppeteer, pydantic-ai, qdrant, replicate-api, selenium, stagehand, tavily-api, vercel-ai-sdk, weaviate, webdriverio
Directed, unique, missing from legacy sitemap 122 109 53
animejs-vs-preact-transitioning
animejs-vs-tsparticles-preact
astro-preact-vs-tuqulore-inc-eleventy-plugin-preact-island
chart-js-vs-tanstack-charts
deepgram-agents-widget-vs-klunqlabs-klunq-widget
floating-ui-vs-motion
fresh-vs-mauroandre-velojs
fresh-vs-neutron-build-core
fresh-vs-nifrajs-web-preact
fresh-vs-tuqulore-inc-eleventy-plugin-preact-island
gsap-vs-tsparticles-preact
hast-util-to-jsx-runtime-vs-mdx-preact
headlessui-vs-oracle-oraclejet-preact
heroicons-vs-preact-feather
htm-vs-preact-browser-bundle
htm-vs-preact-custom-element
i18next-vs-preact-intlayer
kamod-ui-vs-oracle-oraclejet-preact
kamod-ui-vs-public-ui-preact
lingui-vs-preact-intlayer
lit-vs-longsightgroup-qti3-player-preact
lit-vs-public-ui-preact
lucide-preact-vs-preact-feather
monza-editor-preact-vs-prosekit-preact
motion-vs-preact-transitioning
motion-vs-tsparticles-preact
nanostores-vs-nanostores-preact
nanostores-vs-sometic-preact
neutron-build-core-vs-nifrajs-web-preact
preact-custom-element-vs-preliquify-preact
preact-custom-element-vs-zikojs-preact
preact-devtools-vs-preact-testing-library
preact-i18n-vs-preact-intlayer
preact-iso-vs-tuqulore-inc-eleventy-plugin-preact-island
preact-iso-vs-ufbr
preact-iso-vs-wouter-preact
preact-preset-vite-vs-rsbuild-plugin-preact
preact-preset-vite-vs-swc-plugin-prefresh
preact-preset-vite-vs-tsrx-vite-plugin-preact
preact-richtextarea-vs-prosekit-preact
preact-richtextarea-vs-prosemirror-adapter-preact
preact-router-vs-ufbr
preact-signals-vs-signaldb-preact
preact-signals-vs-sometic-preact
preact-signals-vs-tanstack-preact-store
preact-signals-vs-xstate-store-preact
preact-testing-library-vs-storybook-preact-vite
preact-testing-library-vs-vitest-browser-preact
preact-transition-group-vs-preact-transitioning
preact-vs-preact-browser-bundle
prefresh-vs-swc-plugin-prefresh
prosekit-preact-vs-prosemirror-adapter-preact
xstate-vs-xstate-store-preact
~~~
