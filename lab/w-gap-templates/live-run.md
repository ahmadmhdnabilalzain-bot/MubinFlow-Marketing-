# Live run, 2026-12-18

Real tool: headless Chromium via playwright-core, every template from the public API, English and Arabic.

| template | lang | page height 1280 | page height 390 | result |
|---|---|---|---|---|
| clinic-calm | en | 4433 | 6945 | ok |
| clinic-calm | ar | 4395 | 6835 | ok |
| freight-line | en | 2879 | 3975 | ok |
| freight-line | ar | 2768 | 3854 | ok |
| freight-quote | en | 2020 | 2956 | ok |
| freight-quote | ar | 1963 | 2831 | ok |
| clinic-families | en | 3362 | 3807 | ok |
| clinic-families | ar | 3299 | 3764 | ok |
| saas-ops | en | 3183 | 4263 | ok |
| saas-ops | ar | 3160 | 4154 | ok |
| saas-pricing-led | en | 2864 | 3765 | ok |
| saas-pricing-led | ar | 2792 | 3649 | ok |
| store-front | en | 2823 | 4454 | ok |
| store-front | ar | 2852 | 4297 | ok |
| store-gift | en | 2445 | 3134 | ok |
| store-gift | ar | 2450 | 3079 | ok |
| ai-assistant | en | 3566 | 5135 | ok |
| ai-assistant | ar | 3434 | 4984 | ok |
| ai-agents | en | 2548 | 3626 | ok |
| ai-agents | ar | 2468 | 3412 | ok |
| dashboard-analytics | en | 800 | 1409 | ok |
| dashboard-analytics | ar | 800 | 1291 | ok |
| dashboard-sales | en | 800 | 1152 | ok |
| dashboard-sales | ar | 800 | 1094 | ok |
| dashboard-ops | en | 811 | 1353 | ok |
| dashboard-ops | ar | 819 | 1261 | ok |
| dashboard-finance | en | 1033 | 1339 | ok |
| dashboard-finance | ar | 1040 | 1314 | ok |
| app-home | en | 800 | 780 | ok |
| app-home | ar | 800 | 780 | ok |
| app-booking | en | 800 | 780 | ok |
| app-booking | ar | 800 | 780 | ok |
| app-wallet | en | 800 | 780 | ok |
| app-wallet | ar | 800 | 780 | ok |
| app-chat | en | 800 | 780 | ok |
| app-chat | ar | 800 | 780 | ok |
| app-profile | en | 800 | 780 | ok |
| app-profile | ar | 800 | 780 | ok |
| design-sheet | en | 800 | 859 | ok |
| design-sheet | ar | 800 | 801 | ok |
| section-hero-split | en | 800 | 780 | ok |
| section-hero-split | ar | 800 | 780 | ok |
| section-hero-centre | en | 1053 | 780 | ok |
| section-hero-centre | ar | 1001 | 780 | ok |
| section-hero-stats | en | 800 | 780 | ok |
| section-hero-stats | ar | 800 | 780 | ok |
| section-hero-card | en | 800 | 896 | ok |
| section-hero-card | ar | 800 | 787 | ok |
| section-logos | en | 800 | 780 | ok |
| section-logos | ar | 800 | 780 | ok |
| section-stats | en | 800 | 780 | ok |
| section-stats | ar | 800 | 780 | ok |
| section-features | en | 800 | 928 | ok |
| section-features | ar | 800 | 882 | ok |
| section-bento-4 | en | 800 | 895 | ok |
| section-bento-4 | ar | 800 | 874 | ok |
| section-bento-6 | en | 836 | 1522 | ok |
| section-bento-6 | ar | 817 | 1532 | ok |
| section-quotes-wall | en | 800 | 1002 | ok |
| section-quotes-wall | ar | 800 | 978 | ok |
| section-quote-single | en | 800 | 780 | ok |
| section-quote-single | ar | 800 | 780 | ok |
| section-pricing | en | 800 | 1202 | ok |
| section-pricing | ar | 800 | 1207 | ok |
| section-steps | en | 800 | 780 | ok |
| section-steps | ar | 800 | 780 | ok |
| section-faq | en | 800 | 780 | ok |
| section-faq | ar | 800 | 780 | ok |
| section-contact | en | 800 | 780 | ok |
| section-contact | ar | 800 | 780 | ok |
| section-cta | en | 800 | 780 | ok |
| section-cta | ar | 800 | 780 | ok |
| section-footer | en | 800 | 780 | ok |
| section-footer | ar | 800 | 780 | ok |
| section-footer-min | en | 800 | 780 | ok |
| section-footer-min | ar | 800 | 780 | ok |

## Round 2 build (no judge calls, LEDGER 4om, 4oj)

- Ten own pictures (tools/template-art.mjs, Nano Banana 3, metered):
  about USD 0.36 in all; list and tags in `org/template-art.json`,
  files in `packages/page-templates/art/`. Not checked by the picture-fit
  judge (held).
- Exports: html (picture inline), react (component folder) and vite
  (project). Every template's React export compiles and renders the same
  words as its page (tests). A real Vite 8.4.1 build of the clinic-calm
  project passed: `dist` 0.36 kB html, 14 kB css, 233 kB js, picture kept;
  served and opened in Chromium with no page errors
  (`vite-build-clinic-calm.jpg`).
- Testimonial wall and finance dashboard rebuilt (featured quote, avatars,
  stars; labelled line chart with gridlines, meters, headline figure).
- Rows stay gaps, marked "not judged (4oj)".
