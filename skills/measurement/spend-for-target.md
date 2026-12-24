# From a target to the spend it needs

Verified: 2026-12-13; model methods read 2026-12-14
[S14317][S14318]. The response curve is a planning model, not a
platform fact; every parameter is the agency's working rule.

Use when a client names a result ("300 leads a month", "AED 400,000
revenue") and asks what to spend, when a plan must scale past its
history, or when a platform's return and a lift test disagree. Break-
even and contribution are defined in [unit economics](unit-economics.md);
how to read a lift result is in [intervals](intervals.md).

## Map

- Lines 22-35: why the old average fails.
- Lines 36-81: the procedure and a worked case.
- Lines 82-109: attributed against incremental.
- Lines 110-115: what to hand the client.
- Lines 116-139: richer curves (adstock, saturation).
- Lines 140-161: choosing the curve, and traps.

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

## When the power curve is not enough: the methods mix models use

The power curve above has one parameter. Two open-source mix models
document richer ones, read on 2026-12-14:
- **Adstock** (carry-over). Robyn's geometric form adds a share
  `theta` of last week's effect to this week's, so the long-run sum
  is 1 / (1 - theta): theta 0.75 inflates spend four times. Its
  anecdotal weekly ranges: television 0.3 to 0.8, out-of-home, print
  and radio 0.1 to 0.4, digital 0.0 to 0.3 [S14317]. Robyn also
  offers Weibull forms for a lagged peak, which suit long purchase
  windows such as property or cars [S14317].
- **Saturation**. Robyn uses the Hill function, 1 / (1 + (gamma /
  x)^alpha): `gamma` moves the knee, `alpha` bends the curve into an
  S or an L. The marginal response is its slope at the current
  spend, the "next dirham" figure used above [S14317].
- **Priors and calibration**. Meridian lets the analyst state prior
  knowledge, uses geo-level data for more information, and its
  GeoX tool runs geo experiments to calibrate the model [S14318].
  Robyn calibrates the response curve against experiments and
  minimises the error between predicted and tested effect [S14317].
- Meridian answers three questions: historical ROI by channel, the
  response curve of each channel, and how to allocate the future
  budget [S14318].

## Choosing the curve

- Two spend levels, one channel, planning in a meeting: the power
  curve above, with a range.
- Four or more levels, 26 or more weeks, several channels: a mix
  model with Hill saturation and adstock; fix the ceiling first.
- A channel with long purchase delay (property, cars, a clinic
  course): allow lag; a geometric curve under-states the late
  effect.
- Any model result that moves more than a fifth of a channel: test
  it by lift first; calibrate the model to the test [S14317][S14318].
- Always read the curve at the spend you plan, not at the average;
  outside the observed range the curve is a guess.

## Traps

- Fitting b on two levels that differ by under 20 per cent: the
  ratio of logs is noise.
- Mixing a promotion week into one level and not the other.
- Reading adstock theta from one channel's year as a law.
- Letting the plan pass the capacity of the business before it
  passes the ceiling.
