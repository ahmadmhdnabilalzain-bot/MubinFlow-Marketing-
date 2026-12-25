# Cost forecasting, run rate and anomaly detection

Verified: 2026-12-14

Do not wait for month end. At day 10 and day 20 project the month
and flag runs that are out of pattern.

## Run-rate forecast

1. Month-to-date actual cost A at day d of D days.
2. Naive projection = A / d x D.
3. Phasing: if the plan front- or back-loads cost (films early,
   posts late), use the sheet's own phasing: projection = A + (sheet
   cost of the remaining plan) x (A / sheet cost of the elapsed
   plan). The [part-month example](../../examples/variance-part-month.md)
   shows it.
4. Compare with the sheet: ratio = projection / sheet total.

Early-warning triggers [judgment]: ratio above 1.10 at day 10 is
amber; above 1.20 at day 20 is red and goes to the Managing
Director with the [variance split](../../frameworks/variance-split.md)
so far; a retry rate above the sheet allowance in any 7 days is
amber.

## Anomaly detection from the run log

Each run has a cost. Day by day, or per run of the same kind, take
the series and score each point by the median and the median
absolute deviation (MAD). The scaled score is 0.6745 x (x - median)
/ MAD, because for normal data MAD / sigma = 0.6745 [S10412]. A
score beyond 3.5 in absolute value is flagged [judgment]. The
median and MAD are not moved by the outlier itself, which is why they
are used rather than the mean and standard deviation.

`flagAnomalies(series)` in `scripts/cost-simulate.mjs` runs it. The
test series 4.1, 3.9, 4.0, 4.2, 3.8, 19.5, 4.0 flags only the 19.5
(score about 105). A flat series with one different value flags
that value; an all-equal series flags nothing.

## What an alert does

1. A flagged run is looked up in the log: client, route, retries.
2. Cause classes: runaway retry loop; wrong model on a route; longer
   input than counted (a pack sent uncached); a vendor price move.
3. The first two stop the route until fixed; the last two are a
   re-count of the sheet.
4. Log the result in the [bias log](estimate-calibration.md).

## Thresholds to start with

- Per-run cost above 3 x the median of the last 14 same-kind runs:
  red [judgment].
- Day cost above 2 x the median day: amber.
- Any run billed outside an agent's listed model: red.
- FinOps names this anomaly management [S10409]; the same loop
  (detect, triage, fix, record) applies.

## Traps

- Fewer than 7 points: not enough for the median and MAD; use the
  fixed thresholds.
- A planned heavy day (a film render day) flagged: mark planned
  one-offs in the log first.
- Alerting without an owner: each alert names who reads it.

## Choosing

- Median and MAD: fits skewed run costs with outliers. Fixed
  thresholds: fit new routes with few points.
- Median and MAD does not fit a series under 7 points.
- Near alternative: a control chart on the mean. Chosen when the
  series is long and stable; the mean moves with the outlier.
