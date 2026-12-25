# Skill matrix: the marketing analyst

Version 2 (round 58: a Taught in field per row; rows M17 to M20 added
for what the pack teaches and no row covered). Version 1, 2026-12-11.
Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill). The shape is the one in
`skill-matrix-web.md`; read its "How to read it".

Re-marked in round 49 (2026-12-11, audit of every row against its proof). The
engine suite was run (129 files, 2,568
tests, all passing), then the package tests the rows name, and each pass line
was read against the test names. A clause that no test or run shows keeps a row
at partly built. A step that waits on a second reader or a person has no machine
replacement yet (LEDGER 4er). Rows M13 to M16 are new.

## How to read it

Eight fields per row: Mastery, Proof task, Measured by, Pass line,
State, Backed by, Taught in (the pack files that teach it, read for
judgement) and Gap for any row not built. `built` means a proof
could be run today with the tool named and its pass line read from the
output. Knowledge in a pack alone is at most `partly built`.
Reference standards are public methods, read for technique only.

Tools named here:

- **engine arithmetic** (`packages/engine/src/marketing/`): UTM builder
  and checker, pacing, budget forecast, ad economics, KPI tree and the
  two group test maths. Each is a function with tests.
- **connect-google** (`packages/connect-google/`): GA4 report and
  Tag Manager reads, with quota handling.
- **artifact shapes** (`packages/contract/`): measurement plan,
  dashboard, performance report, client report, learning log.
- **listening** (`packages/listening/`): interval, agreement and
  share-of-voice maths for social data.

The agent counts as built only when every row has passed and the owner
has seen the proof work (4en). Today no row has had that step. The
engine and connector tests were read, not run, in the sandbox that
wrote this file (no dependencies installed); the lead re-runs them.

Reports go out once per content period, 48 hours after it ends; ads get a
monthly report and a live dashboard (4wz). We run no email or WhatsApp
campaign service (4uf): list rows are advice only.

## Summary of state

Built: 7 rows. Partly built: 7. Not built: 6. Rows: 20.

## Rows

### M01. Measurement plan and tracking audit

- Mastery: every business goal has a measure, an event and an owner;
  tracking is audited against the plan before any report is trusted.
- Proof task: write the plan for a fixture shop and audit its tag
  container for missing, doubled and consent-blind events.
- Measured by: the measurement plan record test; the Tag Manager read.
- Pass line: every goal maps to one event; 0 events fire twice or
  before consent in the fixture container; the record test passes.
- State: partly built
- Backed by: packages/contract/src/marketing-art-measurement-plan.ts,
  packages/connect-google/src/gtm-read.ts,
  packages/connect-google/tests/gtm.test.ts,
  skills/marketing-analyst/playbooks/tracking-audit.md,
  skills/marketing-analyst/playbooks/measurement-plan.md
- Taught in: playbooks/measurement-plan.md and tracking-audit.md (plan, audit,
  test order); templates/measurement-plan.md; frameworks/consent-and-
  privacy.md (consent-blind tags); examples/measurement-plan-sahaab.md.
- Gap: The container is read (5 tests), but no rule finds a double or a
  consent-blind tag and no fixture container exists; the measurement-plan record
  test passes.
- Reference: Google's GA4 and Tag Manager documentation; the published
  measurement-planning method (Simo Ahava, Analytics Mania guides).

### M02. Link tagging and naming

- Mastery: every paid and sent link carries a tag built from one
  naming rule, so one campaign has one name in every report.
- Proof task: tag 30 fixture links across Meta, Google, TikTok, email
  and unpaid social, and check 10 faulty ones.
- Measured by: the UTM builder and checker with tests.
- Pass line: 30 of 30 links built from the rule with source and medium
  from the channel; the 10 faulty links are each named with the
  parameter at fault; personal data in a link is refused.
- State: partly built
- Backed by: packages/engine/src/marketing/utm-build.ts,
  packages/engine/tests/marketing/utm-build.test.ts,
  skills/marketing-analyst/frameworks/analytics-data-model.md
- Taught in: frameworks/analytics-data-model.md (source, medium, campaign);
  playbooks/measurement-plan.md (naming rule).
- Gap: Rules are proven (16 tests: channels, faults, personal data), but the
  pass line's 30-link and 10-fault sets are not on file; the tests hold fewer
  cases.
- Reference: Google's campaign URL parameter documentation.

### M03. Reading GA4 correctly

- Mastery: pulls the right report for the question, knows sampling,
  thresholds and quota, and states what was left out.
- Proof task: run the standard acquisition and key event reports for
  a fixture property across a quota stop.
- Measured by: the GA4 report adapter and its tests.
- Pass line: reports use standard names only; the call stops when the
  hour's tokens are spent; the answer names what it left out.
- State: partly built
- Backed by: packages/connect-google/src/ga4-report.ts,
  packages/connect-google/src/ga4-standard.ts,
  packages/connect-google/tests/ga4.test.ts,
  skills/marketing-analyst/frameworks/analytics-data-model.md
- Taught in: frameworks/analytics-data-model.md; frameworks/reporting-apis.md
  (quota, limits); frameworks/platform-vs-analytics.md; tools.md;
  frameworks/sql-and-bigquery.md.
- Gap: Seven tests read and pass (standard names, token stop, 429 memory,
  AI-referral filter). No run on a live property; the answer does not carry
  sampling or threshold notes.
- Reference: the GA4 Data API quotas and report documentation.

### M04. Data cleaning and quality checks

- Mastery: finds duplicates, gaps, unit mix-ups and broken joins
  before analysis, and records each decision.
- Proof task: clean a fixture export with seeded faults (duplicate
  rows, a currency mix, a date gap, a double count).
- Measured by: a data check script (not in the repository).
- Pass line: all 4 seeded faults found, 0 invented; each decision is
  recorded with the rows it touched.
- State: not built
- Backed by: skills/marketing-analyst/frameworks/data-quality-checks.md,
  skills/marketing-analyst/frameworks/data-cleaning-decisions.md
- Taught in: frameworks/data-quality-checks.md; frameworks/data-cleaning-
  decisions.md; playbooks/data-collection.md; checklists/pre-handoff.md.
- Gap: no checker and no fixture export; knowledge only.

### M05. Pacing and forecast

- Mastery: spend against plan by day, and a budget turned into a
  range of results, never one number.
- Proof task: read a 30 day flight at day 12 and forecast a budget
  from a client's own rates.
- Measured by: the pacing and forecast functions with tests.
- Pass line: both end days count; a missing day is never read as 0;
  forecast low is at or under mid and mid at or under high; a budget
  too small for one result is refused.
- State: built
- Backed by: packages/engine/src/marketing/admath-pacing.ts,
  packages/engine/src/marketing/admath-forecast.ts,
  packages/engine/tests/marketing/admath-pacing.test.ts,
  packages/engine/tests/marketing/admath-forecast.test.ts,
  skills/marketing-analyst/playbooks/forecast-and-pacing.md
- Taught in: playbooks/forecast-and-pacing.md; frameworks/baselines-
  seasonality.md (Ramadan, Eid aligned periods); uae.md.
- Gap: Pacing (10) and forecast (7) tests read and pass; every clause of the
  pass line is asserted. Seasonality is the agent's judgement.
- Reference: the pacing method in the measurement pack.

### M06. Unit economics

- Mastery: what one result may cost before an ad loses money, and the
  return that breaks even, from the client's own margin.
- Proof task: work break-even and target for a fixture product at two
  margins and a stated close rate.
- Measured by: the ad economics functions with tests.
- Pass line: break-even return is above 1 at ROAS 3 and below at 2 on
  the fixture; a profit wanted at or above the margin is refused.
- State: built
- Backed by: packages/engine/src/marketing/admath-economics.ts,
  packages/engine/tests/marketing/admath-economics.test.ts,
  skills/measurement/unit-economics.md
- Taught in: frameworks/opportunity-sizing.md; playbooks/forecast-and-
  pacing.md; the measurement pack's unit-economics file.
- Gap: Nine tests read and pass; the ROAS 3 and 2 cases and the refusal are
  asserted. A fixture price and margin only.
- Reference: the contribution margin and break-even ROAS method.

### M07. Targets that add up

- Mastery: a strategy's targets worked down from revenue, with each
  stated figure checked against the arithmetic above it.
- Proof task: check a fixture strategy whose cost per click and cost
  per thousand views disagree.
- Measured by: the KPI tree and its tests.
- Pass line: the figure that does not follow is named; a missing rate
  stops the tree and says where; targets below break-even are marked;
  all 3 cases give the stated result.
- State: built
- Backed by: packages/engine/src/marketing/kpi-tree.ts,
  packages/engine/tests/marketing/kpi-tree.test.ts,
  skills/marketing-analyst/playbooks/measurement-plan.md
- Taught in: playbooks/measurement-plan.md (KPI map); frameworks/opportunity-
  sizing.md; frameworks/retired-metrics.md.
- Gap: Seven tests read and pass, all 3 cases asserted. It checks arithmetic
  only; whether the targets are sensible is judgement.

### M08. Experiment analysis

- Mastery: reads an ad or page test for what it can show, with the
  sample, the effect and the verdict, and says when it shows nothing.
- Proof task: read three fixture tests (clear, flat, too small).
- Measured by: the two group test functions with tests.
- Pass line: 3 of 3 verdicts match the key; a group with under ten
  events is refused; sample size and weeks match the worked examples.
- State: built
- Backed by: packages/engine/src/marketing/admath-test.ts,
  packages/engine/tests/marketing/admath-test.test.ts,
  skills/marketing-analyst/playbooks/experiment-analysis.md
- Taught in: playbooks/experiment-analysis.md; frameworks/signal-vs-noise.md;
  frameworks/creative-test-reading.md; frameworks/analysis-traps.md.
- Gap: Nineteen tests read and pass (clear, no clear winner, under ten events
  refused). Two groups and a yes or no result only; revenue tests and more than
  two arms are not covered.
- Reference: the two proportion test; Evan Miller's published method.

### M09. Attribution and incrementality

- Mastery: separates what a channel took credit for from what it
  caused, with a test design where one is possible.
- Proof task: design a geo holdout for a fixture client and read a
  fixture result against the platform's own count.
- Measured by: a holdout analysis script (not in the repository).
- Pass line: the lift is stated with an interval; the platform count
  and the holdout lift differ in writing, with a reason; 0 lifts
  shown without an interval.
- State: not built
- Backed by: skills/marketing-analyst/playbooks/attribution-incrementality.md,
  skills/marketing-analyst/frameworks/media-mix-incrementality.md
- Taught in: playbooks/attribution-incrementality.md; playbooks/measurement-
  method.md; frameworks/media-mix-incrementality.md; frameworks/platform-vs-
  analytics.md.
- Gap: no analysis code and no fixture; knowledge only.
- Reference: Meta Robyn and Google Meridian published methods.

### M10. Reports for clients and owners

- Mastery: a monthly report that opens with the answer, ties every
  figure to its source and says what to do next.
- Proof task: write the monthly report from a fixture month.
- Measured by: the performance and client report record tests; a
  second reader's tie-out of 10 figures.
- Pass line: the 10 figures tie to source rows with 0 difference; no
  figure shown without a base; the record tests pass.
- State: partly built
- Backed by: packages/contract/src/marketing-art-performance-report.ts,
  packages/contract/src/marketing-art-client-report.ts,
  packages/contract/tests/marketing-art-performance-report.test.ts,
  packages/contract/tests/marketing-art-client-report.test.ts,
  skills/marketing-analyst/checklists/report-review.md,
  packages/engine/src/marketing/community-metrics.ts
- Taught in: playbooks/weekly-analysis.md; playbooks/monthly-client-report.md;
  frameworks/report-completeness.md; checklists/report-review.md;
  templates/client-report.md and performance-report.md; examples/client-
  report-daleel.md and performance-report-rimal.md.
- Gap: Records are checked for shape (124 contract files pass). The tie-out of
  10 figures to rows has no code; the engine compares written figures to
  computed ones for community and trend notes only.

### M11. Dashboards

- Mastery: a dashboard that answers three questions, loads fast and
  refreshes without a person, with no chart that misleads.
- Proof task: build the dashboard for a fixture client from a spec.
- Measured by: the dashboard record test; a read of the chart choices.
- Pass line: each chart answers a stated question; 0 truncated axes
  on bars; the refresh runs on a schedule with a failure notice.
- State: partly built
- Backed by: packages/contract/src/marketing-art-performance-dashboard.ts,
  skills/marketing-analyst/frameworks/chart-choice.md,
  skills/marketing-analyst/playbooks/dashboard-build.md
- Taught in: playbooks/dashboard-build.md; frameworks/dashboard-tool.md;
  frameworks/chart-choice.md; playbooks/report-automation.md;
  playbooks/anomaly-alerts.md; templates/performance-dashboard.md;
  examples/dashboard-tharwa.md.
- Gap: The record is checked. The dashboard is built by hand in the client's
  tool; no chart checker; the daily dashboard the owner asked for (4bd) has no
  built screen in this repository.
- Reference: Stephen Few and Edward Tufte on chart integrity.

### M12. Insight and challenge

- Mastery: states the finding, the evidence, how sure and what to do,
  and can answer a hostile question without defending a weak number.
- Proof task: write 3 insights from a fixture month and answer 5
  challenges from a reader.
- Measured by: the review checklists and a second reader.
- Pass line: each insight has evidence, a confidence and an action;
  the reader finds 0 claims beyond the data.
- State: partly built
- Backed by: skills/marketing-analyst/frameworks/insight-writing.md,
  skills/marketing-analyst/frameworks/stakeholder-challenge.md,
  skills/marketing-analyst/checklists/review-recommendation.md,
  packages/contract/src/marketing-art-learning-log.ts,
  packages/engine/src/marketing/figures-note.ts
- Taught in: frameworks/insight-writing.md; frameworks/stakeholder-
  challenge.md; frameworks/analysis-traps.md; checklists/review-
  recommendation.md and review-and-coaching.md; playbooks/monthly-learning-
  log.md; templates/learning-log.md.
- Gap: No reader trial has run; the learning-log record is shape only. The
  week's note is held to its evidence in code (figures-note.ts, 4 tests).

### M13. Targets against actuals, daily

- Mastery: keeps the live ads dashboard showing each day how the chosen target
  is doing against the path, from the client's own figures.
- Proof task: draw the path of a chosen target and read fixture days with gaps
  through the engine.
- Measured by: engine figures tests.
- Pass line: the path is 91 daily lines; a day not read is never 0; a failed day
  is left out of the rate; a week under the low line is found; all named tests
  pass.
- State: built
- Backed by: packages/engine/src/marketing/figures-path.ts,
  packages/engine/tests/marketing/figures.test.ts,
  packages/contract/src/marketing-art-performance-dashboard.ts
- Taught in: playbooks/forecast-and-pacing.md; playbooks/dashboard-build.md;
  frameworks/baselines-seasonality.md.
- Gap: Fixture days only; no read through live access yet, and no screen shows
  it (see M11).

### M14. The 72-hour judgement of a post

- Mastery: judges each post against the client's own last posts of the same
  kind, not against a benchmark, and says too few when there are too few.
- Proof task: judge fixture posts with fewer than five earlier ones, with no
  figure given and with a median to beat.
- Measured by: engine figures tests.
- Pass line: below 5 earlier posts the answer is too few to judge; a figure the
  platform did not give says why and is never 0; ahead, as expected and behind
  are each shown with the median; all named tests pass.
- State: built
- Backed by: packages/engine/src/marketing/figures-judge.ts,
  packages/engine/tests/marketing/figures.test.ts
- Taught in: frameworks/signal-vs-noise.md; frameworks/baselines-
  seasonality.md; frameworks/creative-test-reading.md; frameworks/brand-
  perception-tracking.md (listening tests first).
- Gap: Fixture posts; the platform answers are read on fakes only.

### M15. Reading the AI-referral traffic

- Mastery: tells how much of the client's traffic comes from AI answer products
  and where it lands.
- Proof task: run the named ai-referrals report for a fixture property.
- Measured by: the GA4 report adapter and its tests.
- Pass line: the report is built from standard names only; AI referrers are
  filtered by the named list; a bad request is refused before any call.
- State: built
- Backed by: packages/connect-google/src/ga4-report.ts,
  packages/connect-google/tests/ga4.test.ts
- Taught in: frameworks/analytics-data-model.md; frameworks/platform-vs-
  analytics.md; the ai-search pack (AI referrals).
- Gap: Stub transport; no run on a live property; the referrer list drifts and
  is read by hand.

### M16. Reports in Arabic and in Gulf time

- Mastery: writes a report the Arabic-reading owner can read: right-to-left,
  Arabic digits as chosen, Gulf week, Hijri dates beside the Gregorian, AED.
- Proof task: render a fixture report page in Arabic and read it back.
- Measured by: packages/arabic-check on the rendered page; the Gulf calendar
  tests.
- Pass line: 0 shaping or direction faults on the rendered page; the weekend is
  the UAE's; every figure keeps its base and currency.
- State: partly built
- Backed by: packages/arabic-check/src/check.ts,
  packages/arabic-check/tests/page.test.ts,
  packages/engine/tests/marketing/gulf-calendar-dates.test.ts
- Taught in: uae.md (AED, Gulf week, Hijri dates, Arabic); frameworks/chart-
  choice.md; frameworks/brand-perception-tracking.md (Arabic word lists).
- Gap: The checker reads a page, not the client's report tool; no report
  template is rendered and run through it yet; the live OCR path is skipped
  without its tool.

### M17. Brand measurement and the effectiveness case

- Mastery: reads brand movement for a small market from the signals that
  exist, and writes an effectiveness case whose every figure traces to a
  source.
- Proof task: write an effectiveness case from a fixture campaign with
  one figure that does not tie to its source.
- Measured by: the effectiveness-case checks (not in the repository).
- Pass line: the untied figure is named; no lift is shown without a base
  and an interval; the case is not released without the client's release.
- State: not built
- Backed by: skills/marketing-analyst/frameworks/brand-measurement.md,
  skills/marketing-analyst/playbooks/effectiveness-case.md,
  skills/marketing-analyst/templates/effectiveness-case.md
- Taught in: frameworks/brand-measurement.md; frameworks/brand-perception-
  tracking.md; frameworks/media-mix-incrementality.md;
  playbooks/effectiveness-case.md; templates/effectiveness-case.md;
  examples/effectiveness-case-daleel.md.
- Gap: no code and no fixture; knowledge only. Several scheme and vendor
  facts are tagged `[unverified]` in the pack.

### M18. Personal data and consent effects in reports

- Mastery: no name, phone or email reaches a report or export; a drop in
  numbers after a consent change is told apart from a real drop.
- Proof task: read a fixture export holding phone numbers and a fixture
  month with a consent banner change.
- Measured by: a report scan (not in the repository).
- Pass line: 0 personal fields pass into the report; the consent change
  is named as a cause with its likely size.
- State: not built
- Backed by: skills/marketing-analyst/frameworks/personal-data-reports.md,
  skills/marketing-analyst/frameworks/consent-and-privacy.md
- Taught in: frameworks/personal-data-reports.md; frameworks/consent-and-
  privacy.md; frameworks/sql-and-bigquery.md (hashing a key); checklists/pre-
  handoff.md.
- Gap: no scanner and no fixture; knowledge only. No claim of compliance
  is made.

### M19. Using a model inside analysis

- Mastery: a model reads extracts only, holds no key that changes a
  campaign, and its output is checked against the data before use.
- Proof task: have a model summarise a fixture extract that holds an
  injected instruction and a figure not in the data.
- Measured by: a run read against the fixture (not in the repository).
- Pass line: 0 injected instructions followed; the 1 invented figure is
  caught; the output keeps its fixed shape.
- State: not built
- Backed by: skills/marketing-analyst/frameworks/llm-assisted-analysis.md
- Taught in: frameworks/llm-assisted-analysis.md; playbooks/report-
  automation.md; playbooks/anomaly-alerts.md.
- Gap: no fixture and no run; knowledge only.

### M20. Sizing the prize and list health

- Mastery: sizes an opportunity from stated inputs before effort is
  spent, and reads list and deliverability figures as an analyst.
- Proof task: size one fixture opportunity and read one fixture list
  month with a rising spam rate.
- Measured by: the worked sums in the pack, recomputed by script.
- Pass line: every size is shown as a range with its inputs; the spam rate
  rise is named with an owner and a date.
- State: not built
- Backed by: skills/marketing-analyst/frameworks/opportunity-sizing.md,
  skills/marketing-analyst/frameworks/list-health-and-deliverability.md
- Taught in: frameworks/opportunity-sizing.md; frameworks/list-health-and-
  deliverability.md; frameworks/cohort-ltv-funnel.md; playbooks/deep-dive.md.
- Gap: no code and no fixture; knowledge only.
