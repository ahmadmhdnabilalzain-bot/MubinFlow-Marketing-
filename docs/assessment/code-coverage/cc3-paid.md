# CC3 part 1: paid and measurement packs

Unit CC3, read 2026-12-10. Packs here: ppc-specialist,
performance-lead, measurement, marketing-analyst. Other CC3 packs:
`cc3-site.md`, `cc3-market.md`. Ranked build list: `cc3.md`.

Status: IN = in code, with a test. PART = part in code. TEXT = text only.
Path shortcuts (all under `packages/`):

- CM = connect-meta, CE = connect-email, CW = connect-whatsapp,
  CG = connect-google, SL = site-look, DP = delivery-profiles
- CT = contract, EN = engine/src/marketing, ENT = engine/tests/marketing
- MK = marketing/src/marketing/services, MT = marketing/tests/marketing/
  services

What the product can do today in this area, so the rows read fast:
the tool host offers 25 tools (`CT/src/marketing-tools.ts`). The paid
ones are `ad_build` (Meta only, in effect), `platform_read` (Meta and
LinkedIn organic `results` and `audiences` only), `site_look`,
`site_speed`, `site_survey`, `public_read`, `targets_project`,
`learning_note`. Every other platform id (`google-ads`, `tiktok-ads`,
`linkedin-ads`, `snapchat-ads`, `x-ads`, `google-analytics`,
`search-console`, `tag-manager`) exists as an id only
(`CT/src/marketing-product-platforms.ts`); no connector serves it.

## ppc-specialist (22 capabilities: 7 in, 5 part, 10 text)

| Capability | Status | File or gap |
|---|---|---|
| Look at client page | IN | SL; SL/tests/look.test.ts |
| Build Meta awareness, traffic, | IN | CM/src/ads-build.ts, ads-campaign.ts |
| engagement campaign, paused | | objectives: CM/src/ads-plan.ts:50 |
| | | MT/p6-tools.test.ts; CM/tests/ads.test.ts |
| Switch on, pause, stop all | IN | CM/src/ads-status.ts; ads.test.ts |
| Cap a total at account limit | IN | CM/src/ads-limit.ts; ads.test.ts |
| Check ad file against spec | IN | DP/src/check.ts, data-meta-ads.ts |
| | | data-other-ads.ts; DP/tests/check.test.ts |
| Price a WhatsApp send | IN | CW/src/estimate.ts; CW/tests/proof.test |
| Read Meta ad spend by day | IN | CM/src/ads-spend.ts (`readSpend`); |
| | | CM/tests/ads-more.test.ts |
| Read ad structure, pixels, | PART | `platform_read` has the questions; |
| catalogues, audience estimate | | Meta refuses all but results and |
| | | audiences (CM/src/read.ts:119) |
| Tracking check before launch | PART | SL reads forms, console errors; no |
| | | tag, pixel or event-id inspection |
| Auto-optimise inside release | PART | CM/src/ads-update.ts only lowers a |
| | | budget; no code raises, or reads |
| | | results to propose a move |
| Safe stop when a rule trips | PART | stop-at-once exists (Meta); nothing |
| | | evaluates a stop rule on spend |
| ROI report figures | PART | EN/measures.ts is organic only; |
| | | paid-report shape: CT art-paid-report |
| Meta leads, sales, catalogue, | TEXT | ads-plan.ts allows three objectives |
| click-to-WhatsApp, app campaign | | only; the core UAE goals are absent |
| Build or read Google Ads | TEXT | id only; no connector |
| Build or read TikTok, LinkedIn, | TEXT | ids only; no connector |
| Snapchat, X ads | | |
| Break-even, target, forecast | TEXT | no calculator; plan only checks shape |
| Test sample size | TEXT | frameworks/test-sample-arithmetic.md |
| Offline or enhanced conversions, | TEXT | Meta refuses audiences |
| Conversions API upload | | (CM/src/ads.ts) |
| Customer-list audience upload | TEXT | same; consent record exists (CE) |
| Search-term and negatives mining | TEXT | needs Google Ads reads |
| Disapproval and policy read | TEXT | no ad-status read beyond Meta |
| IO, pacing, make-good, media | TEXT | no calculator |
| maths checks | | |

## performance-lead (11 capabilities: 1 in, 4 part, 6 text)

The pack states it: "No connector to GA4, Search Console, a CRM or
Looker Studio is built for this role" (`skills/performance-lead/tools.md`).

| Capability | Status | File or gap |
|---|---|---|
| Project reach and visit rows | IN | EN/targets-project.ts |
| | | ENT/targets.test.ts |
| Allocation workbook (7 sheets) | PART | CT art-budget-allocation holds the |
| | | table; no workbook or formula writer |
| Stop-loss alert to a person | PART | `watch` alerts and notifier port; |
| | | rules cover machine health and |
| | | organic figures, not spend |
| Launch-gate checks | PART | SL facts only; no tag or consent check |
| Board and CMO pack with charts | PART | studio chart family (studio/src/ |
| | | families/graphics/chart.ts); no |
| | | assembler from a report artifact |
| Unit economics, allowable CPA, | TEXT | no calculator |
| payback, LTV | | |
| Blended against platform, | TEXT | no reconciliation code |
| over-claim ratio | | |
| Forecast low, base, high | TEXT | no forecaster |
| Pacing: plan against actual | TEXT | needs paid reads and a calculator |
| Lead-to-revenue reconciliation | TEXT | needs CRM read; none |
| Holdout and geo-test design | TEXT | shared with ppc, measurement |

## measurement (12 capabilities: 0 in, 2 part, 10 text)

A knowledge pack of 23 files. It names no agency tool; the rows are
what its procedures need a machine for.

| Capability | Status | File or gap |
|---|---|---|
| Consent and cookie check on page | PART | SL reads page facts; no cookie |
| | | or consent-mode inspection |
| KPI and rate arithmetic | PART | EN/measures.ts: organic posts only |
| UTM builder and validator | TEXT | no code; 73 files mention "utm" |
| | | only as data fields or tokens |
| Event taxonomy, naming checker | TEXT | event-taxonomy.md, naming-conv |
| GA4 read: events, key events | TEXT | `google-analytics` id only |
| Offline events to GA4 upload | TEXT | offline-events-to-ga4.md |
| Server-side and dedup (CAPI) | TEXT | server-side-and-dedup.md |
| Data-quality checklist run | TEXT | needs reads; none |
| Test statistics: size, p, MDE | TEXT | test-statistics.md; no code |
| Incrementality, geo-test reads | TEXT | incrementality.md |
| Benchmarks table, dated | TEXT | benchmarks.md is prose |
| Panel traffic estimates | TEXT | no panel provider adapter |

## marketing-analyst (11 capabilities: 4 in, 3 part, 4 text)

| Capability | Status | File or gap |
|---|---|---|
| Public account figures, posts | IN | `public_read`: public-provider, |
| | | CM/src/public.ts; CM/tests/public.test |
| Computed measures of stored posts | IN | EN/measures.ts, measures-set.ts |
| | | ENT/measures.test.ts, measures-set |
| Weekly learning note | IN | EN/figures-note.ts, figures-judge.ts |
| | | MT/figures-wire.test.ts |
| Alarms on a client's figures | IN | EN/figures-alarms.ts; ENT/figures.test |
| Own-account organic results | PART | CM, CT linkedin: days, posts, audience; |
| | | no YouTube or TikTok through `platform_read` |
| Dashboard and report rendering | PART | chart family only; no report builder |
| Competitor and trend watch | PART | `public_read` for 3 platforms; |
| | | none for web, ads or search |
| GA4, Search Console, Ads reads | TEXT | ids only |
| Looker Studio dashboard | TEXT | pack says spec only (tools.md) |
| Attribution, MMM, cohort and LTV | TEXT | no model code |
| Spreadsheet build, formulas | TEXT | no xlsx writer (intake-reader |
| | | reads xlsx only: office-sheet.ts) |
