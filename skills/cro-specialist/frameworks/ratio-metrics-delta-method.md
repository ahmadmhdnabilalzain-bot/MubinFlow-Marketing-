# Ratio metrics and the delta method

Verified: 2026-12-14 against GrowthBook's statistical details and
metrics pages [S33009][S33010]. Formula and worked figures are
arithmetic from those pages, not a source.

Use it before a test whose decision metric is a ratio: average order
value, orders per session, revenue per order, bounce rate. Sample size
and significance for plain rates stay in [test
statistics](test-statistics.md).

Decision rule: when the thing counted in the denominator is not the
thing randomised, the standard error must use the delta method. A
t-test on per-order or per-session rows treats rows from one person as
independent and reports intervals that are too narrow.

## The numbered check

1. Name the unit randomised (the visitor or customer id) and the unit
   in the denominator (order, session, page view). Same unit: it is a
   plain mean or rate; stop here.
2. Different units: it is a ratio metric. Aggregate per randomised
   unit first: one numerator and one denominator per person.
3. The tool must report the delta-method variance [S33009]. Ask it,
   or read its documentation; if it cannot, do not use that metric as
   the decision metric. Use revenue per visitor, whose unit is the
   randomised one.
4. Capping (outlier limits) applies to each person's numerator and
   denominator separately, before the ratio of sums, never to the
   per-person ratio [S33010].
5. Read the result as the ratio of sums, not the mean of per-person
   ratios: a person with one tiny order must not weigh the same as one
   with twenty.
6. Plan the sample with the ratio's variance, not the numerator's.
   Where unavailable, size on revenue per visitor and say so.

## The formula

Per arm, with M the per-person numerator and D the per-person
denominator [S33009]:

- ratio = sum of M / sum of D
- variance of the per-person term = (1 / muD squared) x (varM - 2 x
  (muM / muD) x covMD + varD x (muM squared / muD squared))
- standard error of the ratio = square root of (that variance / n)

The covariance term is why the unit matters: people who order more
often also spend more in total, and ignoring that moves the interval.

## Worked case: average order value, one UAE shop

Per arm: n = 4,000 visitors; mean spend per visitor muM = 300 AED
(standard deviation 200, variance 40,000); mean orders per visitor
muD = 2.0 (standard deviation 1.5, variance 2.25); covariance 250.
Ratio = 300 / 2.0 = 150 AED per order.

1. Inside the bracket: 40,000 - 2 x 150 x 250 + 2.25 x 22,500 =
   40,000 - 75,000 + 50,625 = 15,625.
2. Divide by muD squared (4): 3,906.25; square root: 62.5.
3. Standard error per arm: 62.5 / sqrt(4,000) = 0.99 AED.
4. Difference between two arms: 0.99 x sqrt(2) = 1.40 AED; 95%
   interval half-width 1.96 x 1.40 = 2.74 AED, which is 1.8% of 150.
5. Reading: a gain of 2 AED an order (1.3%) is inside the noise at
   this size; call it unresolved, not a win. Reaching a half-width of
   2 AED needs (1.40 / 1.02) squared, about 1.9 times the visitors
   per arm, so about 7,500.

Check the covariance is possible: 250 against the largest value
possible, 200 x 1.5 = 300, a correlation of 0.83. A covariance above
300 is a data error.

## Traps

- Per-order rows from a store export fed to a two-sample t-test.
- Average order value as the decision metric on a shop with a few
  large orders; cap each person's spend first (step 4).
- Reading a ratio rise as success when both parts fell (fewer orders,
  larger ones): report the parts beside the ratio.
- Daily rows pooled as if independent: one visitor appears on
  several days.
