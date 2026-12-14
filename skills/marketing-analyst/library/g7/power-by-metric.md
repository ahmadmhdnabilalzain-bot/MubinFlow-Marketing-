# Power and sample size by metric

Use before any test, to say how long it runs and what size of change it
can see. Platform details are in
[test statistics](../../../measurement/test-statistics.md) and
[small samples](../../../measurement/small-sample-decisions.md).

Decision rule: size the test on the primary metric's real variance; if
the sample needed exceeds eight weeks of traffic, test a bolder change,
a higher-volume metric or run a before-and-after read.

## Formulas (two-sided 5 percent, power 80 percent)
- Rate per arm: n = 7.85 x (p1(1-p1) + p2(1-p2)) / (p2 - p1)^2, where
  7.85 = (1.96 + 0.84)^2 [S6208].
- Mean per arm: n = 15.7 x CV^2 / rel^2, where CV is standard deviation
  over mean and rel is the relative change to detect.
- Add 10 to 20 percent for dropouts and first-week noise.

## Metric by metric
- Conversion rate (3 percent base): +10 percent relative needs about
  53,200 per arm; +20 percent about 13,900.
- Revenue per visitor (CV 4, typical when few buy): +10 percent needs
  about 25,100 per arm. Cap large orders (winsorise) to cut the CV; at
  CV 2.5 it falls to about 9,800.
- Click-through (1 percent base): small base needs very large n; count
  impressions, not users.
- Leads closed: low base, long lag; test the lead rate, then confirm
  quality on a holdout after the close window.
- Retention at 30 days: n is per cohort, read 30 days after the last
  entrant.
- Ratio metrics (revenue per session): variance depends on both parts;
  use the delta method or a bootstrap.
- Pre-period covariates (CUPED style) cut variance by the squared
  correlation with the pre-metric; useful for returning users.

## Traps
- A revenue test on 2,000 visitors a week never reaches power.
- Powering on the rate and reading the revenue.
- Stopping when power is "reached" mid-week: run whole weeks.

## Choosing
- Rate formula: fits single binary outcomes.
- Mean formula with CV: fits money and time; take CV from 8 weeks of
  data.
- Simulation: fits ratio metrics, clustered data and sequential rules.
- Minimum detectable effect table: fits telling a client the smallest
  change the traffic can show.

## Own run on 2026-12-13
Python normal-approximation formulas and `scripts/stat-checks.mjs
n-prop`, `n-mean` agree: 53,208 (3 percent, +10 percent) and 25,117
(CV 4, +10 percent) per arm.

Sources: [S6208], [S6209].
