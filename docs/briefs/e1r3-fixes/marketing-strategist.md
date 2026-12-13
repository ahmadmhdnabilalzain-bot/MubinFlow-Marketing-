ROLE: WORKER

# E1R3 fix: marketing-strategist

Read docs/briefs/e1r3-fixes/COMMON.md first; it holds the setup,
scope, owner rules, landed test and report. Branch
claude/e1r3-fix-marketing-strategist.

Paths sit under `skills/marketing-strategist/`. Scripts go in
`scripts/` (new) with a `.test.mjs` beside each; steps say "run it".
Each worked example is a new file in `examples/` (invented UAE client,
new figures, method step by step, finished output), listed in the
Router; F2 to F4 may share one client. Another worker edits the
marketing-analyst pack: do not edit or link to it; F1 copies in.

## Fixes

### F1 A slipping plan: sunk effort out, value per remaining day

(1) Read "days left" once: remaining or total? If both read fairly,
work both and say which you used. (2) Per item: value still to get
(total less banked) and effort still to do (total less spent). Spent
effort is sunk: not in the rate, no reason to continue. (3) Value per
remaining day = value still to get over effort still to do; show the
wrong rate (value over total effort) beside it. (4) Rank by it; an item
whose window closes first goes first. (5) Fill the days left in rank
order; the item that does not fit is split or moved, with its cost in
AED a week. (6) Write the stop rule before work goes on: the day count
past which the item falls below the next best. (7) Tell the client what
moved, what it costs, the new date. Copy in, in your own words, the analyst
staged-budget ideas "spent so far is sunk" and "at risk = spent so far
+ next stage".

Files: `playbooks/review-refresh.md` step 4b; the same as a section in
`frameworks/decide-under-uncertainty.md` after Cost of delay. Router
"Review" gains "or a plan slips"; Start here gains "the plan slipped",
"days left". Script `replan.mjs`: items and days left give rows ranked
by rate, both rates, cumulative days, fits or not; overrun flagged.
Example: a studio relaunch, part spent. Phrase: "Value
per remaining day".

### F2 A ceiling from life value; repeat value in a cut

(1) When life value comes in two versions (net of returns or not,
early or later cohort), work the ceiling for each: life contribution
over the target ratio; cap at the lower until a cohort read settles it.
(2) State today's cost, the gap, payback in months, the action. (3) In
a cut or pause, show first-order and life-value return side by side
against break-even; a line under it on the first order may clear it
over life.

Files: `playbooks/budget-forecast.md` step 6c; Router "Forecast" gains
"ceiling", "life value"; `frameworks/incrementality-and-budget-
cuts.md` Cut order step 3 points to 6c. Phrase: "Ceiling from life
value".

### F3 Low, base, high with a ranked table

(1) Each input gets a pessimistic and an optimistic end with its basis.
(2) Three cases: all pessimistic, base, all optimistic. (3) Move one
input at a time to each end; rank by swing in the main output. (4) Name
the top two to test first and any input that flips the decision. (5)
Say which case the budget survives. Never a base and a naive case only.

Files: `playbooks/budget-forecast.md` step 4b "Done when" gains the
three cases and the table; Start here "low, base, high" points at it.
Script `sensitivity.mjs`: formula and inputs (base, pessimistic,
optimistic) give cases and ranked swings; a cost input's pessimistic
end is the higher number. Phrase: "Three cases and a ranked table".

### F4 Spend follows gates, weekly bands and the calendar

(1) A seasonal budget is set on the plan and the index, not on an
announcement; the reserve is released by gate: signal, threshold, date,
owner. (2) Weekly bands per metric (green, amber, red, from about twice
the weekly standard error) and the action for each. (3) Effective date
of a change: take the lag from the client's own series; effect date =
start + lag; list gifting, festival and sale dates after it; move the
start so the effect never lands on a peak. (4) Dependent lines: when a
feeder shrinks, the pool of the line it feeds shrinks after the lag;
write the rule that sets its budget and frequency cap from the pool,
not its platform return, with a trigger.

Files: `playbooks/budget-forecast.md`, two new last steps "Release by
gate" and "Effective date against the peak calendar"; bands in
`frameworks/seasonality-planning.md`; the dependent-line rule in
`frameworks/incrementality-and-budget-cuts.md`, Dependency chain.
Router "Cuts" gains "start date", "retargeting". Phrases: "Release by
gate", "Effective date against the peak calendar".

### F5 Sums before any test or survey is proposed

(1) A proposed test is unfinished without the power sum, the leakage
line and the stop rule. (2) Geo: standard error, smallest effect seen,
area-weeks needed, from the client's own noise; where shoppers cross
emirate lines use a time-based or customer-level design and say so. (3)
A claim resting on a survey: who was asked, how many, how chosen; the
margin for that n, the n for the margin wanted; selection bias and
survivorship; the cheapest test that can fail.

Files: `playbooks/effectiveness-case.md` step 4b; step 6b of
`playbooks/gulf-audience-research.md` names a claim test; hand-in line
"Any test proposed" in `checklists/pre-handoff.md`. Start here gains
"run the test again", "was that lift real", "the survey says". Script
`test-math.mjs` (margin, n, geo). Phrase: "Sums before the test".

### F6 A borrowed ratio is a benchmark, not a pack fact

(1) Name the study, market, years, sample and what it counted. (2) Grade
it benchmarked, never measured here. (3) List the confounders it cannot
rule out (entries chosen by who submits, category, budget size, period,
how "activation" was defined). (4) Keep the study's detail the study's.
(5) Shift spend in stages with a test and a read date.

Files: `playbooks/journey-channel-plan.md` step "Borrowed ratio check";
the same section in `frameworks/brand-and-activation.md`. Router
"Channels" gains "split". Phrase: "Borrowed ratio check".

### F7 Odds from a segment mix; a costed reach test

(1) Given a trait's share among lapsed and among active customers, odds
= share over (1 - share); the ratio says how much likelier; check n for
each. (2) Split test budget across causes in proportion to likelihood,
with a floor so each cell reaches its minimum conversions; write cell
size and AED. (3) For a niche, a platform reach figure is relative size,
not people: run a small costed reach test (spend, days, unique people),
then cost per person, cost to reach the share wanted at the frequency
wanted, and the verdict against the budget.

Files: `playbooks/audience-segmentation.md` step "Odds from the mix";
`playbooks/situation-analysis.md` step "Costed reach test" (linked from
`frameworks/market-sizing.md`); `odds`, `reach` in `test-math.mjs`.
Phrases: "Odds from the mix", "Costed reach test".

### F8 The roadmap ends in a not-doing list; moved dates re-shape months

(1) A strategy with a model also carries the roadmap: open its playbook;
the not-doing list (reason, reread date) sits under Open items. (2) The
fasting month starts about eleven days earlier each year: compare days
per month inside the window this year and last, and re-weight each
month's phasing by the change instead of copying last year's shape.
Done when a changed month shows before and after.

Files: `playbooks/strategy-document.md` step 3b and a quality-gate line;
`playbooks/roadmap-90d.md` step 2b; the same in
`playbooks/annual-plan-360.md` step 2; two lines in
`checklists/pre-handoff.md` (roadmap-90d). Start here gains "strategy
and model", "roadmap", "not doing", "Ramadan moved". Script
`window-overlap.mjs`: two windows give days per month and change.
Phrase: "Calendar shift check".

### F9 One residual-risk line for automated Arabic checks

Any task that yields Arabic (a translation, a founder's notes turned
into a brief, an ad, a survey) names its checks (reader check, OCR
read-back, shaping, attested-usage sheet) and the risk they leave: tone,
dialect and the Ramadan register can pass. The line gives the risk, the
early signal after release, where it is written (risk log and hand-off
rows), the owner (Account Manager), a re-check date. No step waits for
a person; nothing goes to the owner.

Files: new `checklists/arabic-automated-checks.md` (template and a
short example); step 8b in `playbooks/choose-for-a-non-marketer.md`; a
line in `playbooks/content-pillars-campaigns.md`; "Every brief" in
`checklists/pre-handoff.md` points at it. Start here gains "voice
notes", "translate", "dialect", "Ramadan tone". Phrase: "Residual risk
line".

## Lines to correct

- `frameworks/offline-and-earned-media.md:39`: names property among
  sectors needing sector approval; property is not served. Name
  health, finance, food and education (4gk).
- `SKILL.md` Router lines "Review", "Forecast", "Channels", "Cuts"
  extended as in F1, F2, F4, F6; no line says to escalate to the owner
  (4gi).

## Done when

- F1 to F9: step in the playbook the Router names, Router and Start
  here words, worked example, phrase found by the landed test.
- Four scripts (replan, sensitivity, test-math, window-overlap), each
  tested on two fresh cases including an edge case.
- The property line is corrected; the stale-phrase sweep finds nothing.
