# CUPED worked: when it pays and how to check it

Verified: 2026-12-14; GrowthBook's CUPED page re-read that day [S18119]:
the lookback defaults to 14 days of pre-exposure data and can be set
for the organisation, a metric or a metric in one experiment; switch it
off for a metric that has no value before entry; the gain is smaller for
rare metrics and new users. Read when a test has repeat customers and too little
traffic, or when a platform offers CUPED. The formula and the first table
are in [test statistics](../../frameworks/test-statistics.md); this file
adds the run, the checks and the cases where it does nothing.

Decision rule: use CUPED only when the same units were measured before
assignment on the same metric and the correlation is at least 0.3
[judgment]. Fix covariate and window in the plan. Report raw and adjusted
differences side by side.

## Why it works

Each unit's outcome is adjusted by its own past: Y' = Y - theta x
(X - mean X), theta = cov(X, Y) / var(X) on both arms pooled. The mean
difference stays unbiased because X is set before assignment; variance
falls by 1 - r squared. GrowthBook documents regression adjustment plus
post-stratification (country and similar attributes) and cites Netflix at
about 40% variance reduction on key engagement metrics and Microsoft at
the equivalent of 20% more traffic for one team [S8401].

## Own run, 2026-12-14

Simulated 2,000 units, true lift 0.1 sd, pre-period correlation r set in
turn, variance left measured with `cuped()` in
`scripts/check-experiment-stats.mjs`:

| r | Variance left (run) | Theory 1 - r^2 | Units saved |
|---|---|---|---|
| 0.3 | 0.91 | 0.91 | 9% |
| 0.5 | 0.74 | 0.75 | 26% |
| 0.7 | 0.52 | 0.51 | 48% |
| 0.8 | 0.36 | 0.36 | 64% |

Run noise on the lift itself is large at 2,000 units (the raw difference
moved by up to 0.06 sd between runs): CUPED narrows the interval, it does
not make a small sample large. Check the interval, not the point.

## Worked case: invented cafe group, Dubai

Metric: spend per loyalty-app customer in the 14 days after a new-menu
banner. 6,400 customers with at least one order in the prior 14 days;
pre-spend and test-spend correlate at r 0.62. Variance left 0.62; the
detectable lift falls from 4.8% to 3.8% of mean spend (the factor is
sqrt 0.62 = 0.79), equal to running the test with 61% more customers,
or 1 / 0.62 [arithmetic]. Customers with no prior order (new to the
app) have X = 0: they stay in the test, adjusted by theta x (0 - mean X),
and add no gain; report them as a segment lead.

## Steps

1. Pick X: same metric, same unit, window equal to the test window or
   up to four times longer; fixed in the plan. Done when the SQL for X
   is saved.
2. Check X has no arm effect: compare mean X across arms; they should
   match within noise. If not, assignment is broken: see
   [sample-ratio diagnosis](sample-ratio-diagnosis.md).
3. Compute theta on pooled data; adjust; report both differences.
4. Departure: add more covariates (country, device) only if in the plan
   and the platform supports them; never choose by results.

## Choosing

- Fits: repeat-purchase, subscription and loyalty metrics; marketplace
  zones; any unit seen before the test.
- Does not fit: first-visit landing pages (X empty, r near 0); metrics
  with a different definition before and after; tests of a new tracker.
- Why: gain equals r squared; with no history there is none to remove.

## Trap

Using a covariate measured after assignment (the arm can move it, which
biases the lift). Choosing theta or the window after seeing results.
Reading the adjusted number as "more significant" when raw and adjusted
disagree by more than the interval: stop and look for a pre-period
imbalance. Sample-ratio checks use raw counts.
