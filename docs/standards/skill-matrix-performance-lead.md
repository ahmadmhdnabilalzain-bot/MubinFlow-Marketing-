# Skill matrix: the performance lead

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill) and 4eo (websites only for web work). The
same shape and the same meaning of `built` as `skill-matrix-web.md`
and `skill-matrix-logo.md`.

Re-marked in round 49 (2026-12-11, audit of every row against its proof). The
engine suite was run (129 files, 2,568
tests, all passing), then the package tests the rows name, and each pass line
was read against the test names. A clause that no test or run shows keeps a row
at partly built. A step that waits on a second reader or a person is
replaced by the automated readers of LEDGER 4er. Rows PL12 to PL14 are new.

Re-marked in round 58 (2026-12-11, finishing pass): every row gains a
"Taught in" field against the pack as it now stands; rows PL15 to PL18
are new, for what the pack teaches that no row covered. No state of an
older row changed.

Round 60 (2026-12-11): rows PL15 to PL18 each gain a playbook that
teaches the drill and its pass line; no state changed, because no
fixture or automated reader has run yet.

## How to read it

Eight fields per row: Mastery, Proof task, Measured by, Pass line,
Taught in (the pack files that teach it, under skills/performance-lead/),
State, Backed by, Gap. A row is `built` only if its proof could be run
today with the tool named and its pass line read from the output.
Knowledge in a pack alone is at most `partly built`. Each row names
its reference standard under Measured by: public work or a published
method, read for technique only. `built` says the check runs; it does
not say the owner has seen it work (4en). Today no row has had that
step, and no row claims compliance or certification.

Tools named: **the engine checks** (`packages/engine`), run as their test
  files; **the connectors**, tested on fakes; **an automated reader**, a checker
  that reads the
  work against the pack; none is built for the rows that name it.

Ad clients get a monthly report and a live dashboard (4wz); a board page is
the client's to present. No meeting with the client or a platform rep is
planned here.

## Summary of state

Built: 4 rows. Partly built: 12. Not built: 2. Rows: 18.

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
- Taught in: skills/performance-lead/frameworks/unit-economics.md,
  ltv-and-payback.md; examples/rimal-budget-allocation.md
- State: built
- Backed by: packages/engine/src/marketing/admath-economics.ts,
  packages/engine/tests/marketing/admath-economics.test.ts,
  skills/performance-lead/frameworks/unit-economics.md,
  skills/performance-lead/frameworks/ltv-and-payback.md
- Gap: Nine tests read and pass. The changed-input clause is not asserted in a
  test; run by hand, a close-rate change moved only the cost per result, the
  results per sale and the workings. Fixture inputs only.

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
- Taught in: skills/performance-lead/frameworks/forecasting-ranges.md;
  playbooks/peak-season-plan.md
- State: partly built
- Backed by: packages/engine/src/marketing/admath-forecast.ts,
  packages/engine/tests/marketing/admath-forecast.test.ts,
  skills/performance-lead/frameworks/forecasting-ranges.md
- Gap: Seven tests read and pass; the output carries a note that it is not a
  chance. The held-out weeks clause has no code and no test, and the assumptions
  are listed only as workings; no real history is read in.

### PL03. Budget pacing and guaranteed buys

- Mastery: spends the budget to plan across the month, catches under- and
  over-delivery early.
- Proof task: run a fixture month with a mid-month shortfall and an overspend
  through the pacing functions.
- Measured by: admath-pacing tests in packages/engine. Reference: Google Ads
  and Meta published budget pacing behaviour, as method.
- Pass line: the gap against the even plan is printed for each day of the
  fixture, and the shortfall and the overspend show on the days planted.
- Taught in: skills/performance-lead/frameworks/allocation-and-pacing.md,
  guaranteed-buy-pacing.md; playbooks/scale-decision.md
- State: built
- Backed by: packages/engine/src/marketing/admath-pacing.ts,
  packages/engine/tests/marketing/admath-pacing.test.ts,
  skills/performance-lead/frameworks/allocation-and-pacing.md,
  skills/performance-lead/frameworks/guaranteed-buy-pacing.md
- Gap: Ten pacing tests read and pass (ahead, behind, overspend, missing day,
  leap day). Platform spend is read through connectors tested on fakes only.

### PL04. Test design and statistics

- Mastery: sizes a test, refuses to call a result early, and says what the
  test could and could not show.
- Proof task: size a fixture test; read two outcomes: one clear win and one
  noise result.
- Measured by: admath-test tests in packages/engine. Reference: Kohavi, Tang
  and Xu, Trustworthy Online Controlled Experiments, as method.
- Pass line: sample size matches the textbook formula within 1 percent; the
  noise result is called not significant; the win carries its interval.
- Taught in: skills/performance-lead/frameworks/testing-roadmap.md,
  when-to-call-a-lift-test.md; playbooks/measurement-governance.md
- State: built
- Backed by: packages/engine/src/marketing/admath-test.ts,
  packages/engine/tests/marketing/admath-test.test.ts,
  skills/performance-lead/frameworks/testing-roadmap.md
- Gap: Nineteen tests read and pass; the interval is returned and the noise case
  reads no clear winner. Two groups and a yes or no result only; no sequential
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
- Taught in: skills/performance-lead/playbooks/kpis-and-guardrails.md;
  frameworks/risk-controls.md
- State: partly built
- Backed by: packages/engine/src/marketing/kpi-tree.ts,
  packages/engine/tests/marketing/kpi-tree.test.ts,
  skills/performance-lead/playbooks/kpis-and-guardrails.md
- Gap: Seven tests read and pass, but the tree has no guardrail on a branch and
  no test shows a broken leaf changing the top by the computed amount. Fixture
  goals only.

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
- Taught in: skills/performance-lead/playbooks/budget-allocation.md;
  frameworks/marginal-returns.md, channel-roles.md, demand-creation-capture.md;
  templates/budget-allocation.md
- State: partly built
- Backed by: packages/engine/src/marketing/admath-plan.ts,
  packages/engine/tests/marketing/admath-plan.test.ts,
  skills/performance-lead/frameworks/marginal-returns.md,
  skills/performance-lead/playbooks/budget-allocation.md,
  skills/performance-lead/templates/budget-allocation.md
- Gap: Plan arithmetic is tested (10). No response-curve fitting and no
  marginal-return code; the allocation rule is text.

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
- Taught in: skills/performance-lead/frameworks/incrementality-and-holdouts.md,
  blended-vs-platform.md, when-to-call-a-lift-test.md;
  playbooks/measurement-governance.md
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
- Taught in:
  skills/performance-lead/playbooks/lead-to-revenue-reconciliation.md;
  checklists/tie-out.md
- State: partly built
- Backed by: packages/connect-tiktok/src/spend-join.ts,
  packages/connect-tiktok/tests/spend-join.test.ts,
  packages/connect-linkedin/tests/spend-join.test.ts,
  skills/performance-lead/checklists/tie-out.md,
  skills/performance-lead/playbooks/lead-to-revenue-reconciliation.md,
  packages/connect-snapchat/src/spend-join.ts,
  packages/connect-snapchat/tests/spend-join.test.ts
- Gap: Joins exist for TikTok, LinkedIn and Snapchat on fakes, none for Google
  Ads or Meta and none to CRM revenue; the tie-out checklist has no
  automated reader.

### PL09. Platform challenge and launch gate

- Mastery: challenges a platform's own advice and refuses a launch that is not
  ready.
- Proof task: review a fixture plan with five planted flaws against the launch
  readiness gate.
- Measured by: the launch-readiness checklist and an automated reader (none
  built). Reference:
  Google Ads and Meta published best-practice guides, read critically.
- Pass line: all 5 planted flaws are found; the gate returns not ready with
  each reason; 0 platform recommendations adopted without a stated test.
- Taught in: skills/performance-lead/playbooks/launch-readiness-gate.md,
  underperformance-diagnosis.md; frameworks/platform-rep-advice.md,
  automation-governance.md, rejected-practices.md;
  checklists/launch-readiness.md, challenge-platform-structure.md
- State: partly built
- Backed by: skills/performance-lead/checklists/launch-readiness.md,
  skills/performance-lead/playbooks/launch-readiness-gate.md,
  skills/performance-lead/frameworks/platform-rep-advice.md,
  skills/performance-lead/frameworks/automation-governance.md
- Gap: No planted-flaw fixture and no run; a checklist, not a tool. The claims
  and offers gates (preflight) cover the copy side of a launch only.

### PL10. Board and chief marketing officer reporting

- Mastery: one page that a board reads in two minutes and acts on, with true
  numbers and a clear ask.
- Proof task: write the one-page report for a fixture month and give it to
  three automated readers with a question each.
- Measured by: automated readers answering a question each (none built).
  Reference: the published board-report method in
  the IPA Effectiveness Awards case summaries.
- Pass line: all 3 automated readers answer their question from the page alone
  in 2
  minutes; every figure ties to the tie-out.
- Taught in: skills/performance-lead/playbooks/board-and-cmo-reporting.md,
  performance-story.md; checklists/review-recommendation.md
- State: partly built
- Backed by: skills/performance-lead/playbooks/board-and-cmo-reporting.md,
  skills/performance-lead/playbooks/performance-story.md,
  skills/performance-lead/checklists/review-recommendation.md
- Gap: No automated-reader trial; the figures in a board note are not tied to
  rows by a
  tool.

### PL11. Peak season and the Gulf calendar

- Mastery: plans for Ramadan, White Friday, back to school and national days
  with the right budget shape and auction cost.
- Proof task: build the peak plan for a fixture retailer for Ramadan and White
  Friday and compare with the planted calendar.
- Measured by: gulf-calendar-check and an automated reader (none built).
  Reference: published
  regional retail-calendar and auction-cost reports from the platforms.
- Pass line: every peak is dated correctly; the budget shape matches the
  seasonal table; 0 spend planned on a blocked date.
- Taught in: skills/performance-lead/playbooks/peak-season-plan.md;
  frameworks/seasonality-auction.md; uae.md
- State: partly built
- Backed by: skills/performance-lead/playbooks/peak-season-plan.md,
  skills/performance-lead/frameworks/seasonality-auction.md,
  packages/engine/src/marketing/gulf-calendar-check.ts,
  packages/engine/tests/marketing/gulf-calendar-check.test.ts
- Gap: Dates are checked (19 tests); the budget shape and the auction cost in
  Ramadan, White Friday and the Eid weeks are not.

### PL12. Daily alarms on spend and cost

- Mastery: sees overspend, a pace gap, a cost rise and spend with no results the
  same day, and raises each once with its figure and an owner.
- Proof task: run a fixture week through the spend watch with planted overspend,
  a cost rise and spend past the no-result threshold.
- Measured by: engine spend-watch tests.
- Pass line: each planted event raises an alarm naming its figure; 0 alarms on
  the clean days; the same cause raises once; a conversion not given is never
  read as 0; all named tests pass.
- Taught in: skills/performance-lead/frameworks/risk-controls.md;
  playbooks/weekly-review.md; tools.md
- State: built
- Backed by: packages/engine/src/marketing/spend-watch.ts,
  packages/engine/src/marketing/spend-watch-checks.ts,
  packages/engine/tests/marketing/spend-watch.test.ts
- Gap: No alarm for a campaign that stopped spending (zero spend on a live day);
  real spend arrives through connectors tested on fakes only.

### PL13. Media fees, agency margin and tax on paid spend

- Mastery: knows what the agency earns on a paid plan, what the platform and the
  client are billed, and where UAE tax falls.
- Proof task: work a fixture paid plan from cost entries to price and margin,
  with the media fee and tax shown.
- Measured by: engine agency-margin tests.
- Pass line: price less cost equals margin to the fils; every charge counted
  once; the tax line and the media fee are each named; all named tests pass.
- Taught in: skills/performance-lead/playbooks/platform-negotiation-brief.md;
  checklists/agency-vendor-contract.md; uae.md
- State: partly built
- Backed by: packages/engine/src/marketing/agency-margin.ts,
  packages/engine/tests/marketing/agency-margin.test.ts,
  packages/engine/src/marketing/billing-rules.ts,
  skills/uae-media-buying/rates-and-budgets.md
- Gap: Margin on piece cost entries is tested; the engine has no tax rule for
  media spend, no media-fee line and no platform invoice reconciliation.

### PL14. Reading ad accounts on five platforms

- Mastery: reads spend and results from the client's own ad accounts on each
  platform where they run.
- Proof task: read fixture accounts through the Meta, Google, TikTok, LinkedIn
  and Snapchat adapters.
- Measured by: connector tests in each package.
- Pass line: every adapter returns spend and results with the day; a figure not
  given is never 0; the key stays out of every message.
- Taught in: skills/performance-lead/tools.md; playbooks/weekly-review.md
- State: partly built
- Backed by: packages/connect-meta/src/ads-spend.ts,
  packages/connect-google/src/gads-read.ts,
  packages/connect-tiktok/src/ads-read.ts,
  packages/connect-linkedin/src/ads-read.ts,
  packages/connect-snapchat/src/ads-read.ts
- Gap: All tested on fakes; no live account has been read. No Pinterest, X or
  YouTube ad read; no common spend shape across the five.

### PL15. Signing off specialist work

- Mastery: reads a specialist's artifact against its checklist, finds what
  is wrong, and writes notes that coach rather than rewrite.
- Proof task: review a fixture `paid-media-plan` and a fixture `seo-audit`
  each with planted flaws, and write the notes.
- Measured by: the flaws found against the planted list, by an automated
  reader (none built). Reference: the review checklists in this pack.
- Pass line: every planted flaw is named with the checklist line that
  caught it; no flaw is invented; the notes name one fix each.
- Taught in: skills/performance-lead/playbooks/plan-signoff.md,
  specialist-review-notes.md, planted-flaw-read.md;
  checklists/review-paid.md, review-organic.md,
  review-conversion.md, review-lifecycle.md, sign-assessments.md
- State: partly built
- Backed by: skills/performance-lead/playbooks/plan-signoff.md,
  skills/performance-lead/checklists/review-paid.md
- Gap: Knowledge only; no planted-flaw fixture and no automated reader.

### PL16. Lead quality from WhatsApp and phone

- Mastery: judges channels on qualified leads, not form fills, and closes
  the loop with the sales follow-up.
- Proof task: take a fixture month of leads with outcomes and rank
  channels by qualified lead cost.
- Measured by: an automated reader (none built). Reference: published
  offline-conversion method from the platforms.
- Pass line: all fixture leads are ranked; the ranking changes against
  form-fill cost and the shift is explained; WhatsApp and phone leads
  are counted once.
- Taught in: skills/performance-lead/playbooks/lead-quality-loop.md,
  qualified-lead-ranking.md; uae.md; frameworks/blended-vs-platform.md
- State: partly built
- Backed by: skills/performance-lead/playbooks/lead-quality-loop.md
- Gap: Knowledge only; no lead-outcome fixture and no code.

### PL17. Measurement governance and automation

- Mastery: keeps one source of truth for attribution, and accepts or
  constrains platform automation with a written reason.
- Proof task: review a fixture account with a double-counted conversion and
  an automated bidding change with no test.
- Measured by: an automated reader (none built). Reference: Google and
  Meta published attribution help, read critically.
- Pass line: all planted faults are found, the double count included;
  the automation is accepted only with a test, a cap and an owner.
- Taught in: skills/performance-lead/playbooks/measurement-governance.md,
  accept-or-constrain-automation.md;
  frameworks/automation-governance.md, creative-lever.md,
  rejected-practices.md; checklists/challenge-platform-structure.md
- State: partly built
- Backed by: skills/performance-lead/playbooks/measurement-governance.md,
  skills/performance-lead/frameworks/automation-governance.md
- Gap: Knowledge only; no fixture and no code.

### PL18. Paid search and SEO as one programme

- Mastery: splits demand between paid and organic search, and stops paying
  for clicks organic would win.
- Proof task: read a fixture search report and name the queries paid
  should stop buying.
- Measured by: an automated reader (none built). Reference: published
  paid and organic overlap studies, as method.
- Pass line: every named query matches the planted overlap; the saving is
  shown with its assumption.
- Taught in: skills/performance-lead/playbooks/seo-paid-programme.md,
  paid-organic-overlap-read.md; frameworks/demand-creation-capture.md
- State: not built
- Backed by: skills/performance-lead/playbooks/seo-paid-programme.md
- Gap: Knowledge only; no overlap fixture and no code.
