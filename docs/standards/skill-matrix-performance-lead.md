# Skill matrix: the performance lead

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill) and 4eo (websites only for web work). The
same shape and the same meaning of `built` as `skill-matrix-web.md`
and `skill-matrix-logo.md`.

## How to read it

Seven fields per row: Mastery, Proof task, Measured by, Pass line,
State, Backed by, Gap. A row is `built` only if its proof could be run
today with the tool named and its pass line read from the output.
Knowledge in a pack alone is at most `partly built`. Each row names
its reference standard under Measured by: public work or a published
method, read for technique only. `built` says the check runs; it does
not say the owner has seen it work (4en). Today no row has had that
step, and no row claims compliance or certification.

Tools named: **the engine checks** (`packages/engine`), run as their test
  files; **the connectors**, tested on fakes; **a second reader**, a person
  who did not write the work.

## Summary of state

Built: 5 rows. Partly built: 5. Not built: 1. Rows: 11.

## Rows

### PL01. Unit economics and break-even

- Mastery: knows what a customer, a lead and a click are worth, and the cost
  at which a channel stops paying.
- Proof task: give fixture margin, close rate and lead cost; compute
  break-even cost per lead and per sale, then change one input.
- Measured by: admath-economics tests in packages/engine. Reference: the IPA
  Databank and Binet and Field method for payback; standard
  contribution-margin accounting.
- Pass line: every figure matches the hand calculation to the cent; a changed
  input moves only the figures that depend on it.
- State: built
- Backed by: packages/engine/src/marketing/admath-economics.ts,
  packages/engine/tests/marketing/admath-economics.test.ts,
  skills/performance-lead/frameworks/unit-economics.md,
  skills/performance-lead/frameworks/ltv-and-payback.md
- Gap: fixture inputs only; no real client margin has been read in.

### PL02. Forecast with ranges

- Mastery: forecasts as a range with stated assumptions, never a single
  number, and says how wrong it can be.
- Proof task: give a fixture budget with low, middle and high rates from
  history and read the range; then compare it with 4 held-out weeks.
- Measured by: admath-forecast tests in packages/engine. Reference: Hyndman
  and Athanasopoulos, Forecasting: Principles and Practice, as method.
- Pass line: low, middle and high print with their assumptions and the note
  that it is not a probability interval; the held-out weeks fall inside the
  range.
- State: built
- Backed by: packages/engine/src/marketing/admath-forecast.ts,
  packages/engine/tests/marketing/admath-forecast.test.ts,
  skills/performance-lead/frameworks/forecasting-ranges.md
- Gap: the range is the widest honest spread of the rates given, not a
  time-series model; no real history read in.

### PL03. Budget pacing and guaranteed buys

- Mastery: spends the budget to plan across the month, catches under- and
  over-delivery early.
- Proof task: run a fixture month with a mid-month shortfall and an overspend
  through the pacing functions.
- Measured by: admath-pacing tests in packages/engine. Reference: Google Ads
  and Meta published budget pacing behaviour, as method.
- Pass line: the gap against the even plan is printed for each day of the
  fixture, and the shortfall and the overspend show on the days planted.
- State: built
- Backed by: packages/engine/src/marketing/admath-pacing.ts,
  packages/engine/tests/marketing/admath-pacing.test.ts,
  skills/performance-lead/frameworks/allocation-and-pacing.md,
  skills/performance-lead/frameworks/guaranteed-buy-pacing.md
- Gap: pacing is by calendar day against an even plan; platform spend is read
  through connectors tested on fakes only.

### PL04. Test design and statistics

- Mastery: sizes a test, refuses to call a result early, and says what the
  test could and could not show.
- Proof task: size a fixture test; read two outcomes: one clear win and one
  noise result.
- Measured by: admath-test tests in packages/engine. Reference: Kohavi, Tang
  and Xu, Trustworthy Online Controlled Experiments, as method.
- Pass line: sample size matches the textbook formula within 1 percent; the
  noise result is called not significant; the win carries its interval.
- State: built
- Backed by: packages/engine/src/marketing/admath-test.ts,
  packages/engine/tests/marketing/admath-test.test.ts,
  skills/performance-lead/frameworks/testing-roadmap.md
- Gap: two groups and a yes or no result only; no sequential or Bayesian
  option; no peeking guard.

### PL05. KPI tree and guardrails

- Mastery: turns a business goal into a tree of measures with a target and a
  guardrail on each branch.
- Proof task: build the tree for a fixture goal and break one leaf to see the
  effect on the top.
- Measured by: kpi-tree tests in packages/engine. Reference: the North Star
  and driver-tree method as published by Amplitude and McKinsey, as method.
- Pass line: every leaf rolls to the top figure; a broken leaf changes the top
  by the computed amount; every branch has a guardrail.
- State: built
- Backed by: packages/engine/src/marketing/kpi-tree.ts,
  packages/engine/tests/marketing/kpi-tree.test.ts,
  skills/performance-lead/playbooks/kpis-and-guardrails.md
- Gap: fixture goals only; choosing the right goal is judgement and untested.

### PL06. Budget allocation across channels

- Mastery: moves money to where the next dirham earns most, with the response
  curve and risk in view.
- Proof task: allocate a fixture budget across five channels with diminishing
  returns and compare with the known optimum.
- Measured by: admath-plan and a response-curve fit against the fixture
  optimum. Reference: Google Meridian and Meta Robyn open-source media-mix
  methods, technique only.
- Pass line: the allocation is within 5 percent of the fixture optimum return;
  every move cites a curve or a test.
- State: partly built
- Backed by: packages/engine/src/marketing/admath-plan.ts,
  packages/engine/tests/marketing/admath-plan.test.ts,
  skills/performance-lead/frameworks/marginal-returns.md,
  skills/performance-lead/playbooks/budget-allocation.md,
  skills/performance-lead/templates/budget-allocation.md
- Gap: plan arithmetic is tested; no response-curve fitting code exists.

### PL07. Media mix and incrementality

- Mastery: measures what ads caused, with holdouts, geo tests or a mix model,
  and says what cannot be known.
- Proof task: run a fixture geo holdout and a mix model on six months of
  fixture data and compare their estimates.
- Measured by: the two estimates against the planted truth. Reference: Google
  Meridian and Meta Robyn open-source models, and Lift and holdout method from
  published platform papers.
- Pass line: both estimates fall within 15 percent of the planted effect; the
  report names assumptions and an interval.
- State: not built
- Backed by: 
  skills/performance-lead/frameworks/incrementality-and-holdouts.md,
  skills/performance-lead/frameworks/blended-vs-platform.md
- Gap: no holdout design code, no mix model, no fixture with a planted effect.

### PL08. Lead-to-revenue tie-out

- Mastery: ties platform spend to leads to sales so the board sees one set of
  numbers.
- Proof task: tie a fixture month of spend, leads and invoices across three
  platforms and find the planted discrepancy.
- Measured by: the spend-join code in the connectors and the tie-out
  checklist. Reference: published reconciliation method from GA4 and platform
  attribution documentation.
- Pass line: totals tie within 1 percent or the gap is named; the planted
  discrepancy is found and located.
- State: partly built
- Backed by: packages/connect-tiktok/src/spend-join.ts,
  packages/connect-tiktok/tests/spend-join.test.ts,
  packages/connect-linkedin/tests/spend-join.test.ts,
  skills/performance-lead/checklists/tie-out.md,
  skills/performance-lead/playbooks/lead-to-revenue-reconciliation.md
- Gap: joins exist for some platforms only; no join to CRM revenue; no
  planted-discrepancy fixture.

### PL09. Platform challenge and launch gate

- Mastery: challenges a platform's own advice and refuses a launch that is not
  ready.
- Proof task: review a fixture plan with five planted flaws against the launch
  readiness gate.
- Measured by: the launch-readiness checklist and a senior reader. Reference:
  Google Ads and Meta published best-practice guides, read critically.
- Pass line: all 5 planted flaws are found; the gate returns not ready with
  each reason; 0 platform recommendations adopted without a stated test.
- State: partly built
- Backed by: skills/performance-lead/checklists/launch-readiness.md,
  skills/performance-lead/playbooks/launch-readiness-gate.md,
  skills/performance-lead/frameworks/platform-rep-advice.md,
  skills/performance-lead/frameworks/automation-governance.md
- Gap: no planted-flaw fixture and no run; a checklist, not a tool.

### PL10. Board and chief marketing officer reporting

- Mastery: one page that a board reads in two minutes and acts on, with true
  numbers and a clear ask.
- Proof task: write the one-page report for a fixture quarter and give it to
  three readers with a question each.
- Measured by: reader answers. Reference: the published board-report method in
  the IPA Effectiveness Awards case summaries.
- Pass line: all 3 readers answer their question from the page alone in 2
  minutes; every figure ties to the tie-out.
- State: partly built
- Backed by: skills/performance-lead/playbooks/board-and-cmo-reporting.md,
  skills/performance-lead/playbooks/performance-story.md,
  skills/performance-lead/checklists/review-recommendation.md
- Gap: no reader trial; the numbers are not checked by a tool.

### PL11. Peak season and the Gulf calendar

- Mastery: plans for Ramadan, White Friday, back to school and national days
  with the right budget shape and auction cost.
- Proof task: build the peak plan for a fixture retailer for Ramadan and White
  Friday and compare with the planted calendar.
- Measured by: gulf-calendar-check and a second planner. Reference: published
  regional retail-calendar and auction-cost reports from the platforms.
- Pass line: every peak is dated correctly; the budget shape matches the
  seasonal table; 0 spend planned on a blocked date.
- State: partly built
- Backed by: skills/performance-lead/playbooks/peak-season-plan.md,
  skills/performance-lead/frameworks/seasonality-auction.md,
  packages/engine/src/marketing/gulf-calendar-check.ts,
  packages/engine/tests/marketing/gulf-calendar-check.test.ts
- Gap: dates are checked; the budget shape and the auction cost are not.
