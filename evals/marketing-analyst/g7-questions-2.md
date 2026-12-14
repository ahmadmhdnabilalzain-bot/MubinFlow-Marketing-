# Questions G7 part 2: marketing-analyst unit G7

Answer from the pack alone. Each shows the expected answer and the file.
Sources are dated 2026-12-13. Expert items are marked (expert).
Selection items are marked (selection).

### Q22 (expert)
How do you build share of search from Google Trends?

Expected: Freeze a versioned query set (names, misspellings, Arabic forms),
  compare all brands in one query so the scale is shared, export weekly,
  compute shares, smooth over 3 months; Trends values are normalised, not
  counts.

File: library/g7/share-of-search.md Method

### Q23
Sample per arm to see +10 percent on a 3 percent conversion rate?

Expected: About 53,200 (80 percent power, 5 percent two-sided); +20 percent
  needs about 13,900.

File: library/g7/power-by-metric.md Metric by metric

### Q24 (expert)
Why does revenue per visitor need more traffic than conversion rate, and what
  helps?

Expected: High variance (CV about 4); capping large orders and using pre-
  period covariates reduce it; CV 2.5 cuts the need from about 25,100 to 9,800
  per arm.

File: library/g7/power-by-metric.md

### Q25
How many RFM groups do you report, and why?

Expected: Six to nine named groups, not 125 cells; each needs size, profile
  and one action.

File: library/g7/segmentation-rfm.md RFM

### Q26 (expert)
When do you move from RFM to clusters?

Expected: When RFM leaves a large middle that behaves differently and there
  are about 5,000 or more customers with rich behaviour; scale features and
  check stability.

File: library/g7/segmentation-rfm.md Choosing

### Q27 (expert)
Why is accuracy a poor measure for a 2 percent churn model?

Expected: Always predicting no churn is 98 percent accurate; use AUC, top-
  decile lift, Brier and calibration.

File: library/g7/propensity-churn.md Traps

### Q28 (expert)
What is leakage in a churn model?

Expected: Any feature from after the observation date, such as a later support
  ticket; build features only from before it and split by time.

File: library/g7/propensity-churn.md Method

### Q29
What does an uplift model rank that a propensity model does not?

Expected: Who buys because of the offer, not who buys anyway; needs a
  randomised holdout.

File: library/g7/propensity-churn.md Uplift

### Q30 (expert)
What is profit lift for a promotion?

Expected: Lift units x promo margin, less baseline units x discount given
  away, less cost, after netting pull-forward and cannibalisation.

File: library/g7/promotion-lift.md Baseline and lift

### Q31
Support 0.06, A in 200 and B in 150 of 1,000 orders: confidence and lift?

Expected: Confidence 0.30; lift 2.0.

File: library/g7/basket-analysis.md Worked figures

### Q32
Why is a cohort of a young age left out of retention averages?

Expected: It lacks the later days; compare only cohorts of equal age.

File: library/g7/app-cohorts.md Method

### Q33
Why are promo-code sales only a floor for influencer impact?

Expected: Buyers who do not use the code are missed; estimate their share by
  survey and compare with a baseline or control.

File: library/g7/social-influencer-lift.md Method

### Q34
Which Search Console limit stops a table matching the chart total?

Expected: Anonymised queries and row limits in the interface; use the API or
  bulk export for full rows.

File: library/g7/organic-analytics.md Traps

### Q35
Which Arabic letters do you fold when normalising names?

Expected: Alef forms (أ إ آ to ا), ى to ي, ة to ه; remove diacritics and
  tatweel; convert Arabic-Indic digits.

File: library/g7/arabic-name-matching.md Normalise the Arabic

### Q36 (expert)
In the run, why did Fatima Al Hashimi against Fatma Alhashmi score only 0.52?

Expected: The prefix Al stayed a separate token; join Al, Abdul, Bin and Abu
  to the next token before scoring.

File: library/g7/arabic-name-matching.md Own run

### Q37
Which direction rule do you state for time axes in Arabic charts?

Expected: One rule per client: many Arabic publications keep time left to
  right; mirror only if the house style does; state it.

File: library/g7/arabic-reporting.md Layout and charts

### Q38
How do you stop a bidi algorithm scrambling a Latin brand name inside Arabic
  text?

Expected: Wrap it with a dir attribute or the bdi element (dir=auto for
  unknown runs) and set dir=rtl on the container.

File: library/g7/arabic-reporting.md Layout and charts

### Q39 (selection)
Brief: one Dubai store group launched a price cut; three similar Sharjah store
  groups did not; 12 weeks of data. Which method and why not the others?

Expected: Difference in differences (comparable untreated group). Not
  synthetic control (short history), not a geo test (already launched), not
  before-and-after (no control).

File: library/g7/causal-methods.md Choosing; playbook-causal-readout.md

### Q40 (selection)
Brief: a 400-visitor-a-week landing page; the client checks daily and wants a
  call in 3 weeks. Which reading approach?

Expected: Bayesian or sequential read with a loss threshold agreed before the
  test; not a fixed-sample p-value with daily peeks; say the sample is thin.

File: library/g7/bayesian-reading.md Choosing

### Q41 (selection)
Brief: 40 keyword segments scanned for winners; which correction?

Expected: BH at q 0.05 or 0.10, then a rerun on each survivor; Holm suits 3 to
  10 confirmatory tests, not a 40-segment scan.

File: library/g7/multiple-comparisons.md Choosing

### Q42 (selection)
Brief: a Dubai loyalty list of 800 buyers, wants a win-back list next week.
  RFM, clusters or a model?

Expected: RFM with terciles or hand-set bands; too few buyers for quintile
  cells, clusters or a model; keep a holdout.

File: library/g7/segmentation-rfm.md Choosing; propensity-churn.md Choosing

### Q43 (selection)
Brief: a daily-orders series with a weekend shape and Ramadan: control chart
  or seasonal residual?

Expected: Seasonal residual with a calendar guard; a control chart assumes a
  flat, steady series.

File: library/g7/anomaly-detection.md Choosing

### Q44 (selection)
Brief: a client with five channels and 2 years of weekly data asks where to
  move AED 100,000. Which method?

Expected: A mix model with Hill response curves, calibrated to any geo test,
  then 10 to 20 percent moves; not platform reports.

File: library/g7/response-curves.md Choosing

### Q45 (selection)
Brief: a B2B firm with a generic brand name and about 60 searches a week asks
  for share of search. Fit?

Expected: No: generic name and tiny volume make the series noise; use a brand
  survey or branded clicks in Search Console.

File: library/g7/share-of-search.md Choosing
