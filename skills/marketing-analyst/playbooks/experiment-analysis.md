# Playbook: analyse an experiment

## Trigger
A test planned in `experiment-plan` (CRO) or a platform split test ends,
or someone asks whether a change worked.

## Inputs
`experiment-plan` (hypothesis, metric, sample, decision rule), raw
counts per arm, test dates, traffic split, any incidents.

## Steps
1. **Verify the design held.** Planned split versus actual (sample
   ratio check), run length, no overlapping tests, no tracking
   change. Done when each passes or is flagged. Sample ratio check:
   chi-square test of observed arm counts against the planned split;
   below 0.001 do not read the test; 0.001 to 0.01 flag it and
   recheck (measurement pack, test statistics file). Worked: planned
   50/50; observed 1,840 and 1,810 of 3,650 gives chi-square 0.25, p
   about 0.62, fine.
   Observed 5,200 and 4,800 of 10,000 gives chi-square 16.0, p below
   0.001: stop, find the allocation fault, rerun.
2. **Verify the stopping rule.** Compare the end date and size to the
   plan. Done when the test did not stop early on a good-looking
   interim read.
3. **Compute effect and interval** on the pre-registered primary metric
   only, using the method in
   [signal vs noise](../frameworks/signal-vs-noise.md). Done when you
   have lift, interval and the sample behind it.
4. **Check guardrails and segments.** Guardrail metrics (revenue per
   visitor, refund rate, lead quality) must not degrade. Segment cuts
   are exploratory. Done when guardrails are stated.
5. **Decide using the plan's rule.** Ship, kill, or extend with a new
   plan. Done when the decision cites the rule, not a feeling.
6. **Convert to money.** Annualised AED impact range at the current
   volume, discounted for novelty effect. Done when the range exists.
7. **Log the learning** for the next test and the monthly report.
   For a creative test (hook, angle, cover, length) read it with
   [creative tests](../frameworks/creative-test-reading.md) and log its
   limits.

## Decision points
- **Underpowered.** If the interval spans both a worthwhile gain and a
  loss, the answer is "unproven", not "no effect". Say what sample
  would settle it.
- **Winner on a secondary metric only.** Not a win; propose a follow-up.
- **Low-volume UAE accounts.** If the plan needs more weeks than the
  business can wait, switch to a bolder change or a before-and-after
  with a control market, and label it weaker evidence.
- **Calendar contamination.** A test crossing Ramadan, Eid or a sale
  period is read as two periods or rerun.

## Quality gate
Design checks pass; the decision follows the pre-set rule; interval
reported; guardrails reported.

## Output
Findings written into the test record and the next `performance-report`;
the `experiment-plan` owner (CRO) receives the analysis.

## Failure modes
- Peeking until significant. Detect: many interim looks, no
  correction.
- Novelty effect: lift fades by week three. Detect: trend within arm.
- Simpson's reversal across device mix. Detect: arms differ in mix.

## Effort
One to three hours.

## Small budgets: break-even first, then a staged budget
When a test costs real money and the counts are tiny, decide the
rules before the first dirham.
1. **Break-even cost per order** = average order x contribution
   margin (AED 310 x 48% = AED 148.8; break-even ROAS 1 / 0.48 =
   2.08). Written before the test. Done when it is in the plan.
2. **Cost per order from shop orders,** with the exact range for the
   count ([signal vs noise](../frameworks/signal-vs-noise.md)). A
   range that holds break-even proves nothing either way.
3. **No winner on single digits.** Nine against five purchases is
   "unproven"; give the difference interval and the clicks a settling
   test would need and what they would cost. If that cost is not
   worth the answer, test a bolder change (offer, bundle, landing
   page) and judge it first on add-to-cart and checkout starts with
   30 or more events, then on orders.
4. **Stage the spend with a stop-loss and an early stop.** List
   what is already spent as its own row. Total at risk = spent so
   far + the next stage, stated as a share of the budget in question
   (AED 4,500 + AED 9,000 = AED 13,500, 5.6% of AED 240,000). Each
   gate names what must be true to release the next stage: for
   example 40 or more shop orders at or below break-even, or a stated
   repeat-rate case. Miss it and spend stops. Early stop: at a set
   point (halfway through the stage) stop when the exact upper limit
   of the order count cannot reach spend / break-even cost (AED 4,500
   / 149 = 30.2, so 19 or fewer orders stops it).
5. **Ask what the data lacks:** repeat rate and refund rate change
   break-even. Until known, write "Not known" and who is asked.
6. **Report five metrics from shop orders** each week. Spend is the
   owner's decision; the reply is short and plain.
Template: [staged test budget](../frameworks/staged-budget-format.md).
Worked: [Lamsa Candles](../examples/staged-test-noor.md).

## Advanced methods (vendor settings read 2026-12-14)
Settings below are GrowthBook's, an open-source platform the pack names
in [tools](../tools.md); the reasoning holds for any platform, but read
the platform's own page for its numbers.

### Looking early: sequential testing
- **Why.** Reading a fixed-sample test before its planned end inflates
  false positives well above the 5 per cent you set. Two honest fixes:
  do not look, or use an estimator built for looking [S12402].
- **Setting.** Confidence sequences replace confidence intervals. They
  are always wider than fixed-sample intervals; the loss is smallest at
  the tuning sample size N*. Set N* to the total sample (both arms)
  where you expect to decide; the default is 5,000. Three arms with
  3,000 users each compare two arms at a time, so set 6,000. Fix it
  before the test starts and never change it [S12402].
- **Scope.** Frequentist engine only [S12402]; a Bayesian read needs its
  own stopping rule ([Bayesian reading](../library/g7/bayesian-reading.md)).
- **Depart** from sequential when the test must run whole weeks anyway
  (weekday and weekend mix, Friday effects): then read once at the end
  and say the interim looks were not decisions.
- **Trap.** Using N* far from the real decision size, then reading wide
  intervals as "no effect". Wide is the price of looking.

### Fewer users needed: CUPED and post-stratification
- **Rule.** Use the same metric measured before exposure to remove
  between-user noise. Variance falls with the square of the correlation
  between the pre-period and the test metric. Published cases: about 40
  per cent variance cut on some Netflix engagement metrics, about 20 per
  cent more traffic's worth for a Microsoft team [S12403].
- **Start.** Lookback 14 days, the platform default [S12403]. Lengthen
  for low-frequency metrics (a monthly buyer); shorten for engagement
  metrics, where the days just before exposure predict best.
- **Does not apply** to quantile metrics, to ratio metrics that are a
  bandit's goal, or to a metric nobody has a pre-period value for (new
  visitors, a new product): turn it off per metric [S12403]. Read the
  icon that shows where it was not used.
- **Post-stratification** needs pre-computed dimensions and at least one
  dimension (country, device) in the assignment query [S12403]. It
  weights per-segment lifts, so a 48/52 split in one segment does not
  bias the lift.
- **Trap.** Reporting the adjusted lift next to the raw lift of another
  test. Say which was used. Re-run the analysis after toggling [S12403].
- **UAE note.** Most clients have few returning users in the pre-period
  (new brands, ad-led traffic); expect little gain and say so.

### Sample ratio mismatch: find the cause, do not just flag it
Causes the vendor lists, most common first [S12404]:
1. **Exposure fired on the page, not the server.** Slow variants lose
   users before the event fires; the loss differs by arm. Fix: fire the
   exposure on the backend as the denominator, then filter to the
   activated users for the metric.
2. **A condition that differs by arm** in the code that logs exposure,
   or an activation filter downstream of the change.
3. **Identifier mismatch** between the randomising id and the id in the
   warehouse (cookie against login): shows as multiple-exposure
   warnings as well.
4. **Redirect tests** on the front end: a known SRM source; check the
   platform's note for URL redirect tests.
Rule: p below 0.001 means do not read the lift. If the bias cannot be
fixed, the only clean option is to re-randomise and rerun [S12404].

## Traps
- Calling a CUPED win a bigger effect: it is a tighter interval.
- Reading five metrics and reporting the one that moved (see
  [multiple comparisons](../library/g7/multiple-comparisons.md)).
- Stopping on a sequential bound while the arms differ in device mix.
- A run shorter than two business cycles (two weeks) with a weekday
  pattern in the metric.

## Choosing
- Fixed sample, read once: fits a test with a planned size, a calendar
  that is clean, a client who will wait; does not fit a ship-or-kill
  call the owner wants early.
- Sequential: fits a client who will look daily and a change that could
  harm; costs wider intervals. Near alternative, fixed sample plus a
  disciplined "do not look" note, loses when the looks will happen.
- CUPED on: fits stores with returning buyers and metrics with history;
  does not fit new traffic or quantile metrics.
- Before and after with a control market: fits low volume and a change
  that cannot be split; weaker evidence, say so.
Choose by traffic, calendar, who will look, and what a wrong call costs.

Sources: [S12402], [S12403], [S12404].
