# Skill matrix: the marketing analyst

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill). The shape is the one in
`skill-matrix-web.md`; read its "How to read it".

## How to read it

Seven fields per row: Mastery, Proof task, Measured by, Pass line,
State, Backed by, and Gap for any row not built. `built` means a proof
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

## Summary of state

Built: 5 rows. Partly built: 5. Not built: 2. Rows: 12.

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
- Gap: the container is read; no rule finds a double or a consent-blind
  tag, and no fixture container exists.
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
- State: built
- Backed by: packages/engine/src/marketing/utm-build.ts,
  packages/engine/tests/marketing/utm-build.test.ts,
  skills/marketing-analyst/frameworks/analytics-data-model.md
- Gap: none for the rule.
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
- Gap: a stub test; no run on a live property; no check of sampling or
  threshold notes in the answer.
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
- Gap: none for the arithmetic. Seasonality is the agent's judgement.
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
- Gap: none for the arithmetic.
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
- Gap: it checks arithmetic only; whether the targets are sensible is
  the strategist's and the analyst's judgement.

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
- Gap: two groups and a yes or no result only. Revenue tests and
  more than two arms are not covered.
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
  skills/marketing-analyst/checklists/report-review.md
- Gap: records are checked for shape; the tie-out is by a reader.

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
- Gap: the record is checked; the dashboard itself is built in the
  client's tool by hand; no chart checker.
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
  packages/contract/src/marketing-art-learning-log.ts
- Gap: no reader trial has run; the log record is shape only.
