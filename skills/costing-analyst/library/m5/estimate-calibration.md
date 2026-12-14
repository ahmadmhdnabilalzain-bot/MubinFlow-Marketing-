# Calibrating estimates against actuals

Verified: 2026-12-14

An estimator who never checks the sheet against the month that ran
stays as wrong as on day one. Kahneman and Tversky found judgement
optimistic and blind to how similar jobs ended [S10408]; the cure is
a log of estimate against actual, and a correction rule per service.

## The bias log

One row per service line per month, written when the
[monthly check](../../playbooks/monthly-variance-check.md) closes:

    month, service, estimated, actual, ratio (actual / estimated)

Keep the log in the client file or a shared sheet; the sheet never
holds client names in a public file. A ratio above 1 means the sheet
was low.

## The correction rule

1. After 3 months of the same service, take the median ratio.
2. If the median is within 0.95 to 1.05, change nothing.
3. If outside, multiply that service's likely figure by the median
   ratio on the next sheet and note the factor on the sheet.
4. Re-compute after 3 more months. Cap one correction at 25%; a
   larger gap means the run count or the retry rule is wrong, not
   the unit cost ([variance split](../../frameworks/variance-split.md)).
5. Use the median, not the mean: one bad month must not move the
   rule.

## Interval check

For each uncertain line the sheet states a P80 high. Over 10 or
more closed months, about 8 in 10 actuals should fall at or under
their P80. Fewer than 7 means the ranges are too narrow [judgment];
widen the high by one-fifth. Nine or more means they are too wide
and the client is paying for padding.

## Worked

Film seconds, four months: ratios 1.12, 1.30, 1.08, 1.15. Median
1.135, outside the band. Next sheet: likely x 1.135, factor written
beside the line. Voice, same months: 0.98, 1.02, 1.01, 0.97: median
0.995, no change.

## Traps

- Calibrating on one month. Needs 3.
- Correcting a service the plan changed: a new model or route
  restarts the log for that line.
- Folding a one-off (a refused film) into the median; tag one-offs
  and leave them out.

## Choosing

- Fits: a service run each month for several months. Does not fit:
  a one-off shoot (use the [analogy store](analogy-and-parametric.md)).
- Near alternative: adding a fixed padding percentage to all lines.
  Not chosen: it hides which service drifts and does not shrink.
