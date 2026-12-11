# Example: a ranking test on a shared-supply marketplace (Bayt Fix)

Fictional client and data. Uses
[marketplace tests](../frameworks/marketplace-and-interference-tests.md).
Bayt Fix is a booking marketplace for home repairs in 8 zones of Dubai
and Ajman. The product team wants to change the default ranking from
"best rated first" to "soonest available first".

## 1. Why the planned test is not accepted

- 900 bookings a day, 3,300 active providers at about 3.0 bookings
  each a day, 68% utilised; median gap from booking to job 31 hours;
  searches book at 17%.
- The planned user-level 50/50 split puts both arms in front of the
  same providers. A provider shown more in the variant fills up and
  rejects control bookings. The variant wins the race for supply; the
  control arm is hurt; the gap overstates what a full roll-out gives.
- The tool's p-values treat each session as independent, so they
  cannot be used.

## 2. The design

- Unit: zone-window. 8 zones. Twice the 31-hour lag is 62 hours, so
  windows last 72 hours.
- The first 24 hours of each window are washout and dropped, leaving
  48 hours analysed.
- Length: 6 whole weeks, 42 days: 8 x 14 = 112 zone-windows, 56 per
  arm. Not in Ramadan, not in a sale.
- Randomisation: adjacent windows paired, coin flip for the order,
  pairs staggered across zones; the draw is rejected if either arm has
  more than one extra weekend day. Schedule and seed filed before
  launch.
- Overlap check first: 6% of providers serve two zones; below the 10%
  limit, so zones stay separate units.

## 3. The arithmetic

- Decision metric: completed bookings per 100 searches. Last 8 weeks
  cut into 72-hour windows: mean 17.0 per 100, spread across
  zone-windows 13% after zone and weekday effects.
- Pre-period covariate: the same metric for the same zone and weekday
  in the 6 weeks before the start; correlation 0.65, so the spread
  falls to 13% x sqrt(1 - 0.65^2) = 9.9%.
- Detectable change at 56 per arm: 2.8016 x 0.099 x sqrt(2/56) = 5.2%
  relative, about 0.9 booking per 100 searches. A smaller gain than
  that is "not detectable"; the plan says so before launch.
- Five days give under two windows per zone, about 13 in all: not a
  verdict.

## 4. Guardrails (harm thresholds)

Customer cancellation rate up 1 point; provider rejection rate up 2
points; top-tenth share of provider earnings up 3 points; time to
confirm 10% worse; rating down 0.05; support contacts per 100 jobs up
10%. Total completed jobs per zone-day read beside the decision
metric.

## 5. Read-out rules

- Analysis at zone-window level with the pre-period adjustment;
  randomisation test with 10,000 re-draws as the primary interval,
  cluster-robust figures beside it.
- Carry-over check: first against second analysed day in each arm.
- Decision: ship only if the interval's low end is above zero on the
  decision metric and no guardrail breaches. Inconclusive means the
  default stays.
- Early stop for harm only, at the 99% interval.

## 6. What the product manager is told

"Five days cannot give a verdict because the test needs about 112
zone-windows and five days give about 13. In five days you get a check
that arms are balanced and a read of the guardrails. The verdict comes
after six weeks." The change moves provider earnings, so the client's
authorised user releases it and the performance-lead is told.
