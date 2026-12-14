# Questions G7 part 1: marketing-analyst unit G7

Answer from the pack alone. Each shows the expected answer and the file.
Sources are dated 2026-12-13. Expert items are marked (expert).
Selection items are marked (selection).

### Q1
What flags an outlier in skewed order values, and on which scale?

Expected: Robust z = (x - median)/(1.4826 x MAD), flag beyond 3.5; take logs
  first for money, because on the raw scale it flags honest big orders (12
  flagged in the run, 3 on the log scale).

File: library/g7/descriptive-statistics.md Spread and outlier rule

### Q2
Why is the plain z-score unsafe for finding outliers?

Expected: The outlier itself inflates the mean and standard deviation
  (masking), so it hides; use median and MAD.

File: library/g7/descriptive-statistics.md

### Q3 (expert)
A 15,000 AED order sits among 200 AED orders. What do you do before deleting
  it?

Expected: Check order id, customer and source; if real, keep, cap (winsorise
  at the 99th percentile) or report both ways. Drop only proven errors, logged
  with a count.

File: library/g7/descriptive-statistics.md Spread and outlier rule

### Q4
Which summary goes beside a mean of order value?

Expected: The median and a spread (MAD or interquartile range); the mean
  describes the total, the median the typical customer.

File: library/g7/descriptive-statistics.md Decision rule

### Q5 (expert)
Name the four residual checks before trusting a regression.

Expected: Residuals against fitted, influence (Cook's distance), collinearity
  (variance inflation above 5 to 10), and autocorrelation in time series; plus
  never predict out of range.

File: library/g7/regression.md Checks before you trust it

### Q6
A log-log regression of units on price gives -1.73. What does it mean?

Expected: Elasticity: a 1 percent price rise changes units by about -1.73
  percent; elastic, since below -1 a cut raises revenue; margin decides
  profit.

File: library/g7/regression.md; promotion-lift.md Price elasticity

### Q7
Which standard errors do you use by default for marketing regressions?

Expected: Heteroskedasticity-robust (HC1), and cluster-robust when rows repeat
  per store, geo or customer.

File: library/g7/regression.md Method

### Q8 (expert)
State the Bayesian reading of A 120 of 10,000 and B 150 of 10,000 with flat
  priors.

Expected: P(B > A) about 0.97, mean relative lift about 26 percent with an
  interval from about -2 to +59 percent: likely better, wide range.

File: library/g7/bayesian-reading.md Own run

### Q9
What three things does a Bayesian test report?

Expected: Probability B beats A, the credible interval of the relative lift,
  and expected loss if the wrong arm ships.

File: library/g7/bayesian-reading.md Method

### Q10 (expert)
Why does a strong prior mislead a small test?

Expected: A prior worth 1,000 visits swamps 200 visits of data; rerun with a
  flat prior and say so if the answer flips.

File: library/g7/bayesian-reading.md Traps

### Q11
What is the chance of at least one false win across 20 independent cuts at 5
  percent?

Expected: About 64 percent (1 - 0.95^20).

File: library/g7/multiple-comparisons.md Why it bites

### Q12 (expert)
Ten p-values (0.001 to 0.71): how many survive Bonferroni, Holm and BH at 5
  percent?

Expected: One, one and three.

File: library/g7/multiple-comparisons.md Own run

### Q13 (expert)
What does BH control, and when is it not valid?

Expected: The false discovery rate (share of claimed wins that are false);
  valid for independent or positively dependent tests; use Benjamini-Yekutieli
  for arbitrary dependence.

File: library/g7/multiple-comparisons.md Methods

### Q14
Which two checks must agree before an anomaly alert fires?

Expected: Robust z above 3.5 against the same-weekday expectation, and a
  business floor in AED or leads.

File: library/g7/anomaly-detection.md Decision rule

### Q15 (expert)
Why does a 3-sigma alert on 30 daily series still annoy?

Expected: 30 x 0.0027 gives about a 0.08 chance of a false alert per day, one
  every 12 days; add the business floor and group alerts.

File: library/g7/anomaly-detection.md Traps

### Q16
What must be removed or modelled before scoring UAE daily series?

Expected: Ramadan, Eid, National Day and sale days, as known events, or every
  holiday alerts.

File: library/g7/anomaly-detection.md Calendar guard

### Q17 (expert)
Which condition makes difference in differences unsafe?

Expected: Pre-period lines diverging (no parallel trends), or the control
  exposed to the campaign or its own event.

File: library/g7/causal-methods.md Difference in differences

### Q18
What is a placebo test in causal work?

Expected: Run the method on a date with no intervention or on an untreated
  unit; a lift there means the method is unreliable.

File: library/g7/causal-methods.md Synthetic control

### Q19
Minimum history for DiD and for synthetic control?

Expected: 8 or more pre-weeks for DiD; 30 or more pre points for synthetic
  control or CausalImpact.

File: library/g7/causal-methods.md

### Q20 (expert)
Why does average ROAS overstate the next dirham?

Expected: Returns flatten: marginal return is the curve slope at current
  spend; in the run the average at 200 was 1.02, marginal 0.49.

File: library/g7/response-curves.md Own run

### Q21
Where is the best budget split?

Expected: Where marginal returns are equal across channels, net of margin,
  stopping at break-even (1 divided by gross margin); move in 10 to 20 percent
  steps inside the observed range.

File: library/g7/response-curves.md Method
