# Regression for marketing questions

Use when the question is "how much does X move Y, holding Z fixed":
price against units, spend against leads, tenure against retention.
Full media models are in [mix model spec](../../frameworks/mix-model-spec.md).

Decision rule: fit the simplest model that answers the question, read the
interval before the coefficient, and check residuals before you act; a
coefficient is an association until design or a test says cause.

## Method
- Rule: ordinary least squares (OLS) for a continuous outcome; logistic
  regression for a yes or no outcome; Poisson for counts [S6207].
- Starting point: outcome in logs when it is money or counts and effects
  are proportional; then a coefficient reads as a percentage change.
  A log-log fit gives elasticity directly (price up 1 percent, units
  change by the coefficient percent).
- Report: coefficient, 95 percent interval, n, and the effect in the
  client's unit (AED, leads), not the p-value alone.
- Use heteroskedasticity-robust errors (HC1) by default for marketing
  data; use cluster-robust errors when rows repeat per store, geo or
  customer.

## Checks before you trust it
1. Residuals against fitted: a funnel shape means unequal variance; a
   curve means a missing term or a log is needed.
2. Influence: one week with Cook's distance far above the rest can carry
   the whole slope; refit without it and report both.
3. Collinearity: two spend lines that move together give unstable
   coefficients (variance inflation factor above 5 to 10 is the warning).
   Combine them, drop one, or use a penalised fit (ridge), as Robyn does
   [S6211].
4. Time series: residuals correlated week to week make intervals too
   narrow; add a lag or trend, or use robust errors.
5. Out of range: never predict beyond the spend or price range seen.

## Traps
- Reading a coefficient as cause when spend was raised at peak season.
- Adding terms until the fit looks good (overfit); hold out the last
  4 to 8 weeks and compare error there.
- Dropping a negative coefficient silently; see
  [wrong sign](../../examples/wrong-sign-zaytoun.md).

## Choosing
- OLS in logs: fits price and demand, spend and leads over a stable
  range; does not fit a binary outcome.
- Logistic: fits "did the customer convert or churn"; needs 10 or more
  events per predictor as a floor.
- Mix model (Robyn, Meridian): fits multi-channel budget questions with
  60 or more weeks; does not fit one channel, one month.
- Test or geo experiment: fits any "does it cause" question where a
  holdout is possible; regression cannot replace it.

## Own run on 2026-12-13
statsmodels 0.15: 200 invented weekly price points AED 40 to 80, true
elasticity -1.8; log-log OLS returned -1.73 with interval -1.85 to
-1.61, so the interval held the truth. Method as in `stat-checks`
notes; not wired to client data.

Sources: [S6207], [S6211], [S6219].
