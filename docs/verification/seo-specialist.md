# Verification note: seo-specialist

Built 2026-12-06 on branch `claude/kb-seo-specialist`. Public record.

## What was built

A role pack of 42 Markdown files: router, 12 playbooks, 16 frameworks (including
HTML and CSS basics),
4 templates (`seo-audit`, `keyword-map`, `seo-change-set`,
`ranking-report`), 4 worked examples on 4 fixture clients, 2 checklists,
`uae.md`, `tools.md`, `sources.md` (100 sources), plus evals
(10 scenarios and a rubric) under `evals/seo-specialist/`.

## Coverage map

- Jobs 1 to 12 in the brief: `playbooks/seo-audit-run.md`,
  `keyword-research.md`, `on-page-change-set.md`, `content-gap-brief.md`,
  `local-seo.md`, `multilingual-seo.md`, `link-building.md`,
  `store-seo.md`, `monitoring-report.md`, `migration-protection.md`,
  `traffic-drop-diagnosis.md`, `first-90-days.md`.
- Crawling, rendering, indexing, crawl budget:
  `frameworks/crawl-render-index.md`.
- Core Web Vitals: `frameworks/core-web-vitals.md`.
- Architecture and internal linking: `frameworks/architecture-linking.md`.
- Structured data: `frameworks/structured-data.md`.
- Duplicates, pagination, facets: `frameworks/duplicates-facets.md`.
- Search intent and results page: `frameworks/search-intent-serp.md`.
- Topic clusters and trust signals: `frameworks/clusters-eeat.md`.
- Pruning and consolidation: `frameworks/pruning-consolidation.md`.
- Titles, descriptions, images, video: `frameworks/titles-media.md`.
- Link quality, spam policies, anchors: `frameworks/link-quality-spam.md`.
- Search Console and analytics reports: `frameworks/search-console-reports.md`.
- Forecasting and testing: `frameworks/forecasting-testing.md`.
- Non-brand clicks, share of search: `frameworks/kpis-share-of-search.md`.
- Zero-click and AI answers: `frameworks/zero-click-ai.md` (links to the
  shared `ai-search` pack).
- Other engines: `frameworks/other-engines.md`.
- UAE angle: `uae.md`. Tools and APIs: `tools.md`.

## Sourcing

Google documentation pages were opened on 2026-12-06 by in-session
research helpers that read page text; summaries were produced by a fetch
tool and exact wording should be rechecked before quoting. Most Google
help pages show no date, so `published` is `n.d.`. Where a fact could not
be confirmed on an opened page it is tagged `[unverified]`; own
thresholds are tagged `[judgment]`.

## Check results

- `validate-pack`: one expected `length` failure (sources.md); all else PASS.
- `node tools/check-lines.mjs`: PASS.
- Deferred links to shared packs not yet merged: `compliance`,
  `ai-search`, `uae-market`, `measurement`, `ecommerce`.

## What remains

- Image and video specifications, YouTube and marketplace search,
  Arabic normalisation by Google, `.ae` registration rules, the 16-month
  Search Console retention and several tool quotas are tagged
  `[unverified]` and need a source.
- `sources.md` lists every page opened (100 sources); the old checker
  (100 sources), so some verified pages were not listed as sources.
- Independent fact review and the evals run are still to be done.

## Alignment pass (2026-12-06)

Merged the integration branch; applied the hand-offs standard: `Acting
alone` in four columns, frame header and Open items and Hand-off in the
four templates and examples, consumed artifacts named in playbook
inputs, KPI and calendar facts linked to their homes, Sahaab page
figures matched to the fixture file, advertiser permit regulator named
as the National Media Authority.

## Final round (2026-12-06)

Each template holds its whole structure in one fenced block and its
example carries the same headings and fills every field. The change set
gained priority and effort columns and a field-changes section; the
ranking report gained a rankings table and a local and links section.
The review verdicts on the landing page build, QA report and copy
deliverable go on the Reviews line of that document. The sitemap limit,
the crawler fetch limit and the 16-month retention are held in `tools.md`
with their sources.

## Schema pass (2026-12-06)

Examples closed against the stage 2 patch records: built-from lines carry
artifacts and versions only; values typed as the templates ask; one
target URL per cluster; change classes drawn from the template's list
(which now includes indexing); each change row has its change set id,
date and first read; each link won names the page it lifted.

## Mastery build (2026-12-10)

Units and files:

- YouTube and video SEO: `frameworks/youtube-and-video-seo.md`
  (own-site video checklist, key moments and the Arabic language gap,
  YouTube chapters, captions, titles, descriptions, Arabic and English
  titles).
- Log-file analysis, including AI-crawler traffic:
  `playbooks/log-file-analysis.md` (bot verification, waste and
  coverage measures, thresholds, AI-crawler reading, worked example).
- Programmatic SEO guardrails: `frameworks/programmatic-seo-guardrails.md`
  (policy summary, value test, staged release, build rules).
- Dated note on the December 2026 core update:
  `frameworks/google-updates-december-2026.md`; the traffic-drop
  playbook and the forecasting framework now carry the 2026-12-10
  dashboard state.
- Sources S110 to S123, read on 2026-12-10. Evals: scenarios 14 to 22
  and their rubric entries.

Still to measure:

- The 30 per cent waste line, the 70 per cent pilot index line and the
  30-day staleness line are working judgments; check them on the first
  real logs and pilot.
- A YouTube translation-fields claim is tagged `[unverified]`.
- The December 2026 core update was announced and not released at the
  verified date; the note must be refreshed when the dashboard changes.
- A fresh agent has not yet taken scenarios 14 to 22.
