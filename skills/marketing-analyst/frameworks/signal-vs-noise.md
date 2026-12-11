# Framework: signal against noise

Verified: 2026-12-06 (statistics definitions).

## When to use
Before saying a metric rose, fell, won or lost. Always for scorecard
status, anomaly rules and experiment reads.

## Three tools, in order of effort
1. **Control-limit rule for routine metrics.** Take 8 to 12 recent
   comparable periods. Mean plus or minus three standard deviations
   gives control limits; points outside, or a run of points on one side
   of the mean, signal a real shift [S69]. Use the sample standard
   deviation (n minus 1). Four-week limits are a stopgap for new
   accounts; widen to eight weeks as soon as they exist. For small accounts use
   two standard deviations as "watch" and three as "act"
   `[judgment]`.
2. **Interval for a rate.** For a conversion rate with n visits and x
   outcomes, the approximate 95% interval is p plus or minus
   1.96 x sqrt(p(1-p)/n). If last period's rate sits inside it, there
   is no reliable change.
3. **Test for a planned comparison.** Two-proportion test with sample
   size set in advance (see below).

## Minimum counts `[judgment]`
- Do not report a rate change on fewer than 30 outcomes per period.
  At 20 bookings a week, a swing of plus or minus 4 is ordinary noise
  (the standard deviation of a count near 20 is about 4.5).
- Do not rank campaigns on fewer than about 100 clicks each.
- Never call a daily movement on a low-volume client.

## Sample size
- Required sample depends on baseline rate, the smallest effect worth
  detecting, power and alpha. The shared
  [measurement](../../measurement/SKILL.md) pack (test statistics file)
  holds the formula: baseline 10.2% and a detectable lift to 13.2% need
  about 1,798 visitors per variation.
- Rough rule: n per arm = 16 x sigma squared / delta squared, where
  delta is the absolute difference to detect [S57]. It assumes 80%
  power and 5% significance. Calculators differ by method (one online
  calculator gives 2,545 for the same inputs [S56]); use the home's
  formula for plans and the rule for a quick check.
- Small UAE accounts rarely reach this in a month. Choose bolder
  changes, larger effects, or lead-quality proxies; or accept a
  before-and-after read and label it weaker evidence.

## Small counts: the exact (Poisson) range
Under about 30 events the plus-or-minus-1.96 rule misleads. For a
count k, the exact 95% range for the true mean has a lower end of
chi-square(0.025, 2k) / 2 and an upper end of chi-square(0.975,
2k + 2) / 2 [S231]; any spreadsheet
can compute it. Worked values: 5 events: 1.6 to 11.7; 7: 2.8 to 14.4;
9: 4.1 to 17.1; 11: 5.5 to 19.7; 38: 26.9 to 52.2.
- Cost per order from a range: spend / range ends. AED 3,100 on 7
  orders is AED 443; with 2.8 to 14.4 orders, AED 215 to 1,100.
  If break-even sits inside, nothing is proven either way.

## Difference between two rates
Rate difference = p2 - p1; its interval is the difference plus or
minus 1.96 x sqrt(p1(1-p1)/n1 + p2(1-p2)/n2); p from the z score.
Worked: A 5 orders on 1,390 clicks (0.36%), B 9 on 1,500 (0.60%).
SE = sqrt(0.0036 x 0.9964 / 1,390 + 0.006 x 0.994 / 1,500) = 0.00256.
Difference 0.24 points; interval -0.26 to +0.74 points; z 0.94, p
near 0.35. Write "unproven", not "B wins". To settle 0.36% against
0.60% at 80% power needs about 16 x 0.0048 x 0.9952 / 0.0024^2 =
13,300 clicks per arm.

## Peeking
- Stopping a test when significance first appears makes the stated
  significance meaningless [S57]. In the measurement pack's
  simulation (identical variants, 5% baseline), five equally spaced
  looks gave about 14% false positives and ten looks about 19%, against
  the 5% assumed. Fix sample size and end date in the plan, or use a
  sequential design built for early stopping.

## Scorecard status rules
- **On pace:** inside the control limits and at or above target.
- **Watch:** beyond two standard deviations once, or a drifting run of
  four points, target not yet at risk.
- **Act:** beyond three standard deviations, or two consecutive
  periods beyond two, or pace projects a miss.
- **No reliable change:** inside limits; write exactly that.

## Real, or just recent?
Check four things before accepting a change as real:
1. Did tracking, consent, site or budget change on that date?
2. Does a control (another channel, market, product) move too?
3. Is the count large enough (above)?
4. Does it persist in the next period?

## Worked mini-example
Sahaab books 62, 55, 71, 58, 64, 49, 60, 66 consultations over eight
weeks: mean 60.6, sample standard deviation 6.8. Limits 40.2 to 81.0.
This week's 52 is inside the limits: report "no reliable change from
the 8-week mean" and do not trigger a budget cut. A 38 would be
outside and would trigger the anomaly playbook.

## Failure modes
- Treating every red arrow as news.
- Reading a regression-to-the-mean rebound as the effect of last
  week's optimisation (see [analysis traps](analysis-traps.md)).
- Using percent change on tiny bases (2 to 4 is +100%).
