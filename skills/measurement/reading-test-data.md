# Reading test data: in flight, unequal audiences, split data

Verified: 2026-12-14 (every worked figure re-run). Method is
stable; platform delivery behaviour is not, so check the split-test
help page of the platform in use.

Use when a test is still running and someone wants a look, when the
two arms did not reach the same kind of people, when the metrics point
different ways, when a result needs repeating, or when a result is
split by device, market or segment. Sizing and stopping are in
[small and noisy results](small-sample-decisions.md); the formulas are
in [test statistics](test-statistics.md).

## Map

- Lines 23-38: a test still running.
- Lines 39-72: arms that reached unequal audiences.
- Lines 73-92: metrics that disagree.
- Lines 93-141: replications, winner's curse, repeat after an unclear
  first read (planned or not).
- Lines 142-169: split results, Simpson's paradox.
- Lines 170-177: what usually goes wrong.

## Reading a test in flight

Allowed at any time: allocation (is the split what was planned),
delivery and spend per arm, errors, tracking firing in both arms, the
sample-ratio check. Not allowed as a basis for action: the result
metric, any p-value, any "so far B leads" line [S103].

If a client insists on a status, give the plan, not the score: "day 9
of 28, sample 34 percent, tracking and split healthy, no reading until
the planned size." Where an early reading is unavoidable, report it
with its interval and the label "provisional, not a result".

Early gaps shrink: the first days overstate effects, because small
samples are extreme [S112] and novelty can lift a new design before
it fades [S98]. Run whole weeks so each weekday appears equally.

## Arms that reached unequal audiences

A test compares two things only when the arms differ in one thing.
Ad platforms break this when the delivery system, not the analyst,
decides who sees which ad: each ad is shown to the people it expects
to respond, so the arms hold different audiences. A gap between them
then mixes the effect of the creative with the effect of who was
reached. Delivery shifts toward the apparent winner within days
[S98][judgment].

Check first, before any reading:
1. Are the audiences the same definition and the same size? Compare
   age, gender, device, placement, new against returning, and
   past-buyer share across arms.
2. Are impressions within about 10 percent of each other [judgment]?
3. Did the platform use a randomised split tool, or two ordinary ads
   in one ad set? Only the first randomises people. Meta's own page
   says a test splits audiences so nobody sees both versions, asks
   for the same budget in both, and advises against turning ads on
   and off by hand because the result is unreliable [S18012].

If the arms differ, there is no test. Options in order of strength:
- Re-run with the platform's split-test tool, or equal-budget
  separate ad sets with disjoint audiences, one variable changed.
- Compare within matched segments (past buyers with past buyers) and
  report each segment on its own, if each holds at least 30 events [judgment].
- Report the result as an observation about delivery, not about the
  creative, and do not scale on it.

Worked case (fictional café group): variant B converts at 6.0 percent,
A at 2.0 percent. B was shown 70 percent to returning customers, A 15
percent. Returning customers convert at about 8 percent whatever they
see, new at 1.5 percent. Expected rate if the creative did nothing: B
0.7 x 8 + 0.3 x 1.5 = 6.05 percent; A 0.15 x 8 + 0.85 x 1.5 = 2.48
percent. The three-fold gap is explained by audience mix; the creative
effect is not shown.

## Metrics that disagree

Typical: click-through rate up, conversion rate down; reach up,
revenue flat; platform conversions up, orders flat. Handle in order:
1. Return to the primary metric written in the plan. It decides. The
   other metrics are guardrails or diagnostics, not second votes.
2. A leading metric (clicks) that rises while the primary (orders per
   visit) falls usually means the ad attracted the wrong people or the
   promise does not match the page. Report both and recommend the
   primary.
3. Metrics on different bases (per impression, per click, per session)
   can move in opposite directions without conflict. Convert to one
   chain: impressions, click-through, conversion, value per
   conversion; see [KPIs by funnel stage](funnel-metrics.md).
4. If two sources disagree on the same metric, go to
   [reconciling reports](reconciling-reports.md) before reading either.
5. Twelve metrics checked give a false positive by chance; label
   post-hoc findings exploratory ([test statistics](
   test-statistics.md), multiple comparisons).

## Replications and the winner's curse

The arm picked because it looks best is likely to have had good luck;
the selected effect overstates the true one, and the next run reads
smaller [S112][judgment]. So:
1. Treat a first win as a hypothesis when the interval's low end is
   below the lift that pays.
2. Plan the confirmation at least as large as the first test, and size
   it on the low end of the first interval, not the point estimate.
3. Pre-register the same metric and rule. A confirmation that changes
   the rule is a new test.
4. Scale in steps while confirming: ship to a share of traffic and
   keep the holdout.
5. Before combining a repeat with the first run, ask one question
   first: was the repeat planned before the first look, or run because
   the first read was unclear? Then follow the matching case.

Two cases for a repeat:
- (a) Planned in advance, same metric, rule and allocation, the number
  of runs fixed before any result. Pool the counts and recompute the
  interval; do not average the p-values [S103][judgment].
- (b) Run because the first read was unclear ("flat, so run it
  again"). The decision to run again depended on the data, so this is
  a second look with a stopping choice, as in peeking: a pooled
  interval is too narrow and the false-positive rate rises
  ([test statistics](test-statistics.md), peeking) [S103][judgment].
  Do not present the pooled figure as the answer. Report it as
  exploratory, say that the choice to re-run depended on the first
  result, and decide on a fresh confirmation read alone, sized as in
  item 2. Where the first interval's low end is at or below zero, size
  it on the smallest lift worth acting on.

Worked case for (b) (fictional: a client's own email subject test, which
we only advise on; click rate). Run 1:
A 100 clicks of 2,000 (5.0 percent), B 120 of 2,000 (6.0 percent); gap
1.0 point, interval about -0.4 to +2.4: unclear. The team sends again,
unplanned. Run 2: A 100 of 2,000, B 130 of 2,000 (6.5 percent); alone,
gap 1.5 points, interval about 0.1 to 2.9. Pooled: A 200 of 4,000
(5.0), B 250 of 4,000 (6.25); gap 1.25 points, interval about 0.2 to
2.3. The pooled interval clears zero only just, and it was reached by
choosing to look again after an unclear first run. It licenses "B may
be better, worth a confirmation". It does not license "B wins by 1.25
points" or a client claim of a proven lift. Next step: a fresh run read
alone, about 8,000 sends per arm to detect 1 point at a 5 percent
base [judgment: house sizing formula], with the rule written first.

Two tests that disagree are one test with a wide interval, but a repeat
chosen after seeing the first result is not a clean second sample.
Pool only under (a); under (b) the pooled figure is exploratory.

## Split data

A result can be split by device, market, language, new against
returning, or time. Splits are useful for diagnosis and risky for
conclusions.

Simpson's paradox: an association can reverse when a population is
split into subpopulations [S18013]; an arm can lead in every segment
and trail in the total when the arms hold different segment mixes
[S111]. Worked case
(fictional): A got 400 mobile visitors and 1,600 desktop; B got 1,600
mobile and 400 desktop. A converts 6 percent on mobile (24) and 10
percent on desktop (160): 184 of 2,000, 9.2 percent. B converts 7
percent on mobile (112) and 11 percent on desktop (44): 156 of 2,000,
7.8 percent. B wins in both segments and loses overall because most of
its traffic was mobile, which converts less. Compare like with like:
weight both arms to the same mix (half mobile, half desktop): A 8.0
percent, B 9.0 percent. Report the weighted figure and say that the
raw totals are driven by mix.

Rules for split results:
1. Choose the splits before the test; any other split is exploratory.
2. Each cell needs the same sample discipline as the whole: under 30
   events, direction only.
3. A segment that "wins" while the total is flat is a search for noise
   until a second test repeats it.
4. If the arms' segment mixes differ materially, the sample-ratio
   check is the first thing to examine inside the segment.
5. Report the total, the segments and the mix together.

## Choosing

- A platform test with a split tool and equal budgets: read after the
  planned size. Two ordinary ads in one ad set do not suit a test.
- Arms with unequal audiences: compare inside matched segments only if
  each holds 30 events; otherwise report delivery, not the creative.
- A first win with a low end under the paying lift: confirm before
  scaling; size on the low end.
- A repeat planned before the first look: pool. A repeat run because
  the first was unclear: read it alone.
- Splits chosen before the test: use them for decisions. Splits found
  after: exploration only.

## Failure modes

- Looking at the result "just to check" and then changing the plan.
- Comparing arms that reached different people.
- Choosing the one favourable segment from a flat test.
- Shipping the first winner without a confirmation.
- Pooling a repeat run because the first read was unclear, and
  reporting the pooled figure as the answer.
