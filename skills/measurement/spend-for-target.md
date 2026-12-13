# From a target to the spend it needs

Verified: 2026-12-13. The response curve is a planning model, not a
platform fact; every parameter is the agency's working rule.

Use when a client names a result ("300 leads a month", "AED 400,000
revenue") and asks what to spend, when a plan must scale past its
history, or when a platform's return and a lift test disagree. Break-
even and contribution are defined in [unit economics](unit-economics.md);
how to read a lift result is in [intervals](intervals.md).

## Map

- Lines 19-32: why the old average fails.
- Lines 33-78: the procedure and a worked case.
- Lines 79-106: attributed against incremental.
- Lines 107-111: what to hand the client.

## Why the old average does not carry over

The last AED spent buys less than the average AED: the platform serves
the best-fitting people first, then reaches further. So cost per result
rises with spend. Two numbers matter:
- **Average cost** = total spend / total results.
- **Marginal cost** = extra spend / extra results between two budget
  levels. It is the price of the next result, and it is always above
  the average when returns diminish.

Decide on marginal cost. A campaign can show an average cost under
break-even while its last AED loses money; stop raising spend when the
marginal cost reaches the break-even cost per result [judgment].

## The procedure

1. **Ceiling**: break-even cost per result from [unit economics](
   unit-economics.md): contribution per result over the horizon the
   client accepts. Never plan above it.
2. **History**: at least two spend levels for the same channel and
   objective, each covering at least 30 results [judgment] and whole weeks, no
   promotion or season change between them. If there is only one
   level, use the stated range in step 4 and say the curve is assumed.
3. **Fit the curve**: results N = k x spend^b, with b between 0 and 1.
   From two points, b = ln(N2 / N1) / ln(S2 / S1). Values near 1 mean
   cost holds as spend grows; 0.5 means cost doubles for each doubling
   of spend [judgment: a planning curve, not a platform law].
4. **Spend for the target**: S = S1 x (target / N1)^(1 / b). Average
   cost = S / target. Marginal cost = average cost / b.
5. **Range, not point**: repeat with b lowered and raised by 0.15.
   Report low, central and high spend and the marginal cost for each.
6. **Check against the ceiling**: if the marginal cost in the central
   case exceeds the ceiling, the target is too large at this return;
   propose the volume where marginal cost equals the ceiling.
7. **Release in steps**: ask for the spend in two or three stages, each
   stage gated on measured marginal cost over whole weeks. Re-fit the
   curve at each stage.

Worked case (Sahaab Skin Clinic, fictional). Ceiling: contribution per
booked consultation AED 871 over 12 months (see unit economics worked
example 2). History: AED 30,000 gave 115 bookings (average AED 261);
AED 45,000 gave 150 (average AED 300). Marginal cost between the two:
15,000 / 35 = AED 429. b = ln(150 / 115) / ln(1.5) = 0.66.
Target 220 bookings a month: S = 30,000 x (220 / 115)^(1 / 0.66) =
AED 80,730; average AED 367; marginal AED 560. Range: b = 0.51 gives
AED 108,307 and marginal AED 974, above the AED 871 ceiling; b = 0.81
gives AED 67,136 and marginal AED 379. Verdict: AED 80,000 is
plausible but the worst case breaks the ceiling. Ask for AED 55,000
first, read the marginal cost after four weeks, then release the next
stage. Capacity (consultation slots) caps the target before cost does,
so confirm it ([unit economics](unit-economics.md) example 4).

Where the target is revenue, convert it first: results = revenue / value
per result, using the order value of the period being planned.

Two channels: fit each curve alone and allocate so marginal costs are
equal across them; the cheaper average channel is not automatically
the one to feed [judgment]. Do not split by each platform's own claimed
results, because their credit overlaps ([attribution](attribution.md)).

## Attributed against incremental return

A platform's results count every conversion it can credit, including
people who would have bought anyway. Incremental results are the ones
the advertising caused, from a holdout, geo or lift test
([incrementality](incrementality.md)).

Incrementality factor f = incremental results / attributed results,
from a test. Cost per incremental result = cost per attributed result
/ f. The plan must clear the ceiling on the incremental figure.

Worked case (same clinic): attributed cost AED 300 at AED 45,000. A
holdout shows f = 0.65 (interval 0.40 to 0.90). Cost per incremental
booking = 300 / 0.65 = AED 462; at f = 0.40 it is AED 750; at 0.90, AED
333. Against the AED 871 ceiling all three clear; against a stricter
AED 600 internal cap the low end fails.

Rules:
1. Use f from a test on the same channel and objective; carry it
   across months only until the next test. Brand and retargeting
   campaigns have low f; prospecting has higher f [judgment].
2. With no test, plan on attributed cost with a stated haircut range
   and book a test before the second budget stage.
3. Do not multiply the factor by a marginal cost taken from
   attributed data without noting that both are estimates; carry the
   interval through.
4. Report both costs side by side in the plan.

## What to hand the client

A one-page plan: target, ceiling, history used, low, central and high
spend, marginal cost at each, the stage gates, the capacity check and
the test that will replace the assumed parameters.
