# Verification note: marketing-analyst pack

## What was built
Role pack `skills/marketing-analyst/`: router, 12 playbooks, 15
frameworks, 4 templates, 4 examples, 2 checklists, `uae.md`,
`tools.md`, `sources.md` (80 sources). Evals in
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
  (2026 Eid al-Adha date, TikTok limits, Search Console window,
  click-to-WhatsApp reporting and similar). A reviewer should re-check
  them.
- Platform limits change; the files carry a Verified date.
- `sources.md` exceeds the old 300-line limit by design (80 sources).
- Review pass: worked numbers recomputed by script; source ids
  corrected; managing director review step added; local and messaging
  reporting sections added to `frameworks/reporting-apis.md`.
- Alignment pass: templates carry the hand-off header and the Open
  items and Hand-off sections; measurement plan written as v1 and v2
  with a KPI map; event, medium and campaign names, tolerances,
  unit economics, sample size, data protection status and calendar
  dates now point to the measurement, compliance and uae-market packs.
- Final round: each template holds its structure in one fenced block;
  the four examples carry the template headings and header fields; the
  client-report example gained goal, actual, gap and pace per KPI, a
  channel table with figure source, learnings with a null result,
  recommendations with owner, cost, effect, deadline and client
  decision, and next-month lists.
- Examples pass: every field a template names has a value in every
  example row (or "Not known:" and how it is found); owners are agent ids
  or named people with roles; dates are YYYY-MM-DD; the measurement plan
  decision cadence allows quarterly.
