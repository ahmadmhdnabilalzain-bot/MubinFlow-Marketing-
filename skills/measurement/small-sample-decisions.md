# Small and noisy results: deciding, stopping and saying it

Verified: 2026-12-14 (every worked figure re-run). The mathematics is
stable; platform behaviour is not.

Use when a client says "we only have a few results", "can we call it",
"can we stop the test", "the rule keeps pausing good ads" or "how big
must the test be". It sits on top of [test statistics](
test-statistics.md), which holds the formulas; this file holds the
decisions, the wording and the traps for automatic rules. For the
interval behind a figure see [intervals](intervals.md).

## Map

- Lines 22-57: can we stop or call it.
- Lines 58-84: how to word the verdict.
- Lines 85-107: how big, and a test that cannot be sized.
- Lines 108-119: noise in counts and ratios.
- Lines 120-147: why automatic rules misfire.
- Lines 162-168: what usually goes wrong.

## Can we stop or call it

Answer in this order; the first "no" ends the check.

1. Is the sample size and stop date written down from before launch
   ([test statistics](test-statistics.md), peeking)? If not, the test
   has no valid stopping point; write the plan now and treat the data
   so far as exploratory.
2. Has the planned sample been reached, in whole weeks? If not, do not
   call a winner. Early looks at the result metric raise the
   false-positive rate well above 5 percent [S103].
3. Is the sample-ratio check clean? If not, stop reading the result.
4. Do the groups have at least 10 events each? Below that, normal
   intervals fail; use exact methods or the rule of three
   ([test statistics](test-statistics.md)) and say the count is too
   small to judge [S127].

Permitted early stops, each decided before launch:
- **Harm**: a variant breaks checkout, tracking or a legal claim. Stop
  on the guardrail, not on the result metric.
- **Futility or clear win under a sequential design**: only where the
  test was set up with always-valid p-values or a stricter boundary
  [S103].
- **Budget cap**: the plan names a spend ceiling. State that the test
  then ends "not shown", not "lost".

A tool's "chance to win" figure (a Bayesian readout) does not replace
the plan: reading it daily and stopping at a threshold is peeking in
another form and inflates false wins unless the stopping rule was set
and tested beforehand [S103][judgment].

A founder who says "B is ahead, switch A off" is asking for a decision,
not a test. The cheap move that keeps the test valid is to keep both
arms running and cap the budget of the one you doubt; switching it off
turns the experiment into a guess [judgment].

## Worded verdicts

A verdict has three parts: what was seen, how far it can be trusted,
what happens next. Use one of four forms, picked by the interval, not
by the p-value alone [S102].

- **Clear difference**: interval wholly above zero and above the
  smallest lift that pays. "B beat A by 1.1 to 2.9 points; ship B."
- **Positive but smaller than needed**: interval above zero, but the
  low end is under the break-even lift. "B is better; the gain may be
  too small to repay the change. Ship only if the change is free."
- **Not shown**: interval spans zero. "No clear winner: the data fit
  anything from a small loss to a large gain. Run to the planned size
  or decide on cost, not on this result." Never "no difference" and
  never "B is better".
- **Too small to read**: under 10 events a group, or under a quarter of
  the planned sample. "Too few results to judge; this is direction
  only."

Worked wording (Rimal Roastery, fictional; its own send, we only
advise). Two subject lines, 600
sends each: 24 and 36 clicks (4.0 and 6.0 percent). Difference 2.0
points, standard error 1.26, interval -0.5 to +4.5, pooled z 1.59,
p = 0.11. Verdict: not shown. A 2.0-point gap from a 4.0 percent base
needs about 1,860 sends per line, three times what was sent. If the
send costs nothing, sending B to the rest is a fair default; write it
as "B, unproven" and keep the next send a test.

## Sizing and the test that cannot be sized

Use the house formula ([test statistics](test-statistics.md)). Two
checks before agreeing a test:
1. Convert the sample into weeks at the client's real traffic. If it
   exceeds eight weeks, the test is too slow to inform a decision;
   offer a bigger change, a higher-volume metric (add-to-cart in place
   of purchase) with the proxy named, or no test [judgment].
2. Halving the detectable lift roughly quadruples the sample, because
   n scales with 1 / delta squared. A client who asks for "a small lift
   but quickly" is asking for the impossible: say so with the weeks.

Worked case: baseline 2.5 percent, target 3.5 percent: 4,564 per
group (computed with the house formula); at 400 visitors a day split
two ways that is 23 days, so run four whole weeks. A 4 to 5 percent
change needs 6,742 per group.

When the test cannot reach size, say which of three routes you take:
decide on cost and risk (the change is cheap and reversible), pool
repeats that were planned before the first look
([reading test data](reading-test-data.md)), or
use a larger-effect hypothesis. Do not run the small test and report a
winner.

## Noise in counts and ratios

A count of events in a fixed period behaves like a Poisson count: its
variance equals its mean [S321][S18007]. Standard deviation is the square root,
so relative noise is 1 / sqrt(count): 6 leads, 41 percent; 30 leads,
18 percent; 100 leads, 10 percent. A ratio such as cost per lead
inherits the noise of its count when spend is steady.

Rule: do not read a change in a count or ratio unless it exceeds two
standard deviations of the count behind it, and do not act on one
period when the count behind it is under 30 [judgment].

### Automatic rules fire on noise

A rule such as "pause an ad set when daily cost per lead exceeds AED
90" is a test run every day with no sample size. Worked case (fictional
ad set): spend AED 420 a day, true mean 6 leads, true cost per lead
AED 70. The rule trips at 4 or fewer leads (420 / 90 = 4.67). With a
Poisson mean of 6, P(4 or fewer) = 28.5 percent a day, so a healthy ad
set is flagged on about one day in three and, across seven days, with
90 percent probability [judgment: computed from the Poisson formula].

Design an automatic rule like a test:
1. Measure over a window that holds at least 30 events [judgment]:
   seven to fourteen days at six a day. Seven days at 42 leads has a standard
   deviation of 6.5, or 15 percent.
2. Set the threshold from break-even, not from the average, and add the
   noise band: a pause line of 1.5 times target on a 7-day window.
3. Use a stop-loss for the no-result case: at two times target cost with
   no result, alert and check tracking and the funnel; at three times,
   pause, once tracking is confirmed working [judgment].
4. Require two consecutive windows before pausing, and let the client confirm a
   pause that would remove a major share of spend.
5. Log every automatic action; review the false-pause rate monthly.
6. Never let a rule act on an ad set that is inside its platform
   learning period; the figures are not stable there.

Also check the opposite rule: "scale when ROAS exceeds 3" fires on
lucky days. Apply the same window and noise band before raising a
budget.

## Choosing

- A cheap, reversible change with traffic too low to size: decide on
  cost and risk; do not run a test that cannot finish in eight weeks.
- A change that can hurt (price, checkout, a legal claim): a full test
  with a guardrail stop; do not use a sequential shortcut without a
  plan written first.
- Repeats of the same send or ad planned in advance: pool and read
  one interval; unplanned repeats follow
  [reading test data](reading-test-data.md).
- An automatic rule: a seven to fourteen day window with at least 30
  events; a one-day rule does not suit any account under about 30
  leads a week.

## Failure modes

- Reading a percentage change without the count behind it.
- Calling a four-day test because the gap is large: large gaps are
  common early and shrink [S112].
- Quoting a p-value as the chance the result is real [S121].
- Stopping the arm that spends more, then reporting its CPA as worse.
