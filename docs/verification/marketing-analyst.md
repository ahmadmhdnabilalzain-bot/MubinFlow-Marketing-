# Verification note: marketing-analyst pack

## What was built
Role pack `skills/marketing-analyst/`, as it stands after round 58:
router, 15 playbooks, 26 frameworks, 6 templates, 6 examples, 4
checklists, `uae.md`, `tools.md`, `sources.md` (95 sources). Evals in
`evals/marketing-analyst/`: questions and scenarios in four files each,
with a rubric for each set.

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
  click-to-WhatsApp reporting and similar). They are re-checked against an
  opened page by the next automated source pass.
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

## Mastery build (2026-12-10)

Units and files:
- Unit 1, brand measurement: `frameworks/brand-measurement.md`; short
  cross-reference added to `frameworks/media-mix-incrementality.md`.
- Unit 2, effectiveness case: `templates/effectiveness-case.md`,
  `playbooks/effectiveness-case.md`,
  `examples/effectiveness-case-daleel.md`.
- Evals: questions Q40 to Q48, scenarios 14 to 17 with rubric.

Written while web access was limited to search summaries. Claims tagged
`[unverified]` rest on those and are to be re-read on their own pages:
- effie.org entry kit and judging pages (section weights, word limits)
- developers.google.com/meridian (amount of data needed, calibration)
- facebookexperimental.github.io/Robyn (data requirements)
- ipa.co.uk, Binet and Field (60:40; share of search lead times)
- support.google.com Brand Lift minimum budgets; Meta and TikTok
  brand-lift requirements (not read at all)

Still to measure: share-of-search signal for a real client's category;
tracker cost quotes; whether an award scheme accepts indexed figures.

## V-research pass (2026-12-10)

- Cleared: Google Brand Lift minimum budgets, UAE row read [S213];
  Effie four-pillar scoring weighted to results [S214]. The 23/23/23/30
  split was not on the page and is removed from the template.
- Still `[unverified]`, page opened but silent: IPA 60:40 (ipa.co.uk
  home and publication page); Meridian 104-point sample note
  (developers.google.com/meridian pages read, not found); Effie word
  limits.
- Not located: Meta brand lift help article (business/help rendered but
  no article id known; guessed ids returned 404); TikTok brand lift
  (ads.tiktok.com/help article URLs returned "no longer exists").
- Out of this brief's list, left as they were: TikTok reporting API,
  Apple tracking permission, Search Console 16 months.

## Finishing pass (round 58)

Checked by automated readers: `node tools/validate-pack.mjs`, link and
router scripts, `node tools/check-lines.mjs`.

- Router: all 60 files other than `SKILL.md` are linked from it; no
  link in the pack is dead. No file was removed: no file is covered by
  a newer judgement file in the pack.
- Sources: every source id in `sources.md` is cited by a file; none
  was removed.
- Matrix: `docs/standards/skill-matrix-marketing-analyst.md` is
  version 2. Each row has a Taught in field; rows M17 to M20 (brand
  measurement and the effectiveness case, personal data and consent,
  models inside analysis, sizing and list health) cover what the pack
  teaches and no row did. No state of M01 to M16 changed; no new run.
- Still `[unverified]`: the items listed above, unchanged.
- Round 60 (decision 4er): person lines reworded. Readers are now
  `packages/reader-panel`, `packages/arabic-check`, `packages/listening`
  and `packages/watch`. Tag, query and domain access is the client's;
  releases are the client's (release level, LEDGER 4a). M17 to M20 stay
  not built: knowledge only, no fixture.
