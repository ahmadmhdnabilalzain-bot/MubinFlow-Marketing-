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
