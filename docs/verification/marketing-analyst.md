# Verification note: marketing-analyst pack

## What was built
Role pack `skills/marketing-analyst/`: router, 12 playbooks, 15
frameworks, 4 templates, 4 examples, 2 checklists, `uae.md`,
`tools.md`, `sources.md` (37 sources). Evals in
`evals/marketing-analyst/`: 11 scenarios and a rubric.

## Coverage map
- Measurement plan, tracking audit, collect and join, dashboard,
  weekly analysis, monthly report, deep dive, experiment, forecast,
  anomalies, attribution: `playbooks/` (one file each); report
  automation added.
- Analytics data model: `frameworks/analytics-data-model.md`.
- Dashboard tool: `frameworks/dashboard-tool.md`.
- Spreadsheet methods: `frameworks/spreadsheet-methods.md`.
- Platforms against analytics: `frameworks/platform-vs-analytics.md`.
- Consent and browser privacy: `frameworks/consent-and-privacy.md`.
- Data quality: `frameworks/data-quality-checks.md`.
- Baselines, seasonality, holidays: `frameworks/baselines-seasonality.md`.
- Noise against signal: `frameworks/signal-vs-noise.md`.
- Cohort, lifetime value, funnel, segments:
  `frameworks/cohort-ltv-funnel.md`.
- Media mix, incrementality: `frameworks/media-mix-incrementality.md`.
- Chart choice and annotation: `frameworks/chart-choice.md`.
- Insights, summaries, ranking: `frameworks/insight-writing.md`.
- Reporting APIs: `frameworks/reporting-apis.md`.
- Personal data: `frameworks/personal-data-reports.md`.
- Traps: `frameworks/analysis-traps.md`.
- UAE angle: `uae.md`. Tools: `tools.md`.

## Checks
See the commit for results of `validate-pack` and `check-lines`.

## What remains
- Facts tagged `[unverified]` were not confirmed on an opened page
  (AED peg, 2026 Ramadan day, TikTok limits, Search Console window and
  similar). A reviewer should re-check them.
- Platform limits change; the files carry a Verified date.
- Second pass: 76 sources restored after the `sources.md` line limit
  was lifted; key limits re-checked by search (GA4 key events, Meta
  attribution windows, Google Ads access levels).
