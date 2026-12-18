# Live run, 2026-12-18

Real tool: headless Chromium via playwright-core, every template from the public API, English and Arabic.

| template | lang | page height 1280 | page height 390 | result |
|---|---|---|---|---|
| clinic-calm | en | 4013 | 6537 | ok |
| clinic-calm | ar | 4031 | 6456 | ok |
| freight-line | en | 2713 | 3864 | ok |
| freight-line | ar | 2645 | 3743 | ok |
| freight-quote | en | 2020 | 2964 | ok |
| freight-quote | ar | 1963 | 2839 | ok |
| clinic-families | en | 2636 | 3316 | ok |
| clinic-families | ar | 2615 | 3377 | ok |
| saas-ops | en | 3183 | 4270 | ok |
| saas-ops | ar | 3160 | 4161 | ok |
| saas-pricing-led | en | 2166 | 3290 | ok |
| saas-pricing-led | ar | 2136 | 3174 | ok |
| store-front | en | 2713 | 4209 | ok |
| store-front | ar | 2742 | 4053 | ok |
| store-gift | en | 1885 | 2904 | ok |
| store-gift | ar | 1890 | 2849 | ok |
| ai-assistant | en | 3399 | 5032 | ok |
| ai-assistant | ar | 3310 | 4881 | ok |
| ai-agents | en | 2410 | 3381 | ok |
| ai-agents | ar | 2372 | 3167 | ok |
| dashboard-analytics | en | 800 | 1332 | ok |
| dashboard-analytics | ar | 800 | 1265 | ok |
| dashboard-sales | en | 800 | 1152 | ok |
| dashboard-sales | ar | 800 | 1094 | ok |
| dashboard-ops | en | 811 | 1353 | ok |
| dashboard-ops | ar | 819 | 1261 | ok |
| dashboard-finance | en | 800 | 1275 | ok |
| dashboard-finance | ar | 800 | 1250 | ok |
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
| section-hero-centre | en | 800 | 780 | ok |
| section-hero-centre | ar | 800 | 780 | ok |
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
| section-bento-4 | en | 800 | 903 | ok |
| section-bento-4 | ar | 800 | 882 | ok |
| section-bento-6 | en | 836 | 1402 | ok |
| section-bento-6 | ar | 817 | 1486 | ok |
| section-quotes-wall | en | 800 | 780 | ok |
| section-quotes-wall | ar | 800 | 780 | ok |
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

## Judged beside HorizonX (tools/templates-beat.mjs)

Ten pairs, three rounds (rounds 1 and 2 before the colour, heading,
duplicate-content and phone fixes; round 3 after). Verdicts:
`org/template-verdicts.json`; pictures and the judge's answers:
`lab/w-gap-templates/pairs/`. Round 3: one win of ten (saas-ops vs
mosk), nine falls, almost all on originality (ours 2-3, theirs 5-6).
No row moves to ours. Spend about USD 6.6 (30 pair calls).
