# Marketing mix modelling in practice: data, priors, calibration

Verified: 2026-12-14. Read when a client asks "which channel really
works" across media that platforms cannot compare, or when a vendor
offers a model. Scoping and the decision to model sit in the
marketing-strategist pack (`mmm-scoping`); this file is the run:
what the data must look like, how Robyn and Meridian differ, how a
lift test calibrates the model, and how to read the result.

## What the tools are

Robyn (Meta, open source) fits a ridge regression, because media
series move together; it searches settings with Nevergrad and keeps
the models on the Pareto front of two errors: fit (NRMSE) and how
far the spend share departs from the effect share (DECOMP.RSSD)
[S11341]. Trend, season and holidays come from Prophet [S11341].
Meridian (Google, open source) is Bayesian: you state priors for
each channel and the model returns ranges, and it can take reach and
frequency data and past experiments as priors [S11342]. Neither needs a
licence fee. You have no model tool: write the brief, and read a run
made by the client's analyst that keeps client data off third parties.

## Data the model needs

1. History: Robyn's guide says at least two years of weekly data, or
   four to five years if only monthly [S11340]; Meridian says two
   years of weekly data for geo-level models and three for national
   models, three if monthly [S11342]. A UAE client with 14 months of
   data does not qualify: say so and run lift tests instead.
2. Observations per variable: about 10 per independent variable
   [S11340]. 104 weekly rows carry about 10 variables, counting
   controls, so merge channels before you fit.
3. One outcome (revenue or conversions), one row per week or day.
4. Media as spend and, where the platform gives it, impressions;
   Robyn advises splitting a channel into meaningful variables
   (prospecting and retargeting) before using spend alone [S11340].
5. Controls: price and promotion, stock-outs, and the UAE calendar:
   Ramadan, Eid, the shopping festival, White Friday, school terms.
   Build the holiday table by hand from the client's own calendar;
   do not rely on a country code in the tool [judgment].
6. Check the series by eye before any fit: gaps, a tracking change,
   one platform that restated its numbers.

## Settings that matter

- Adstock: Robyn's geometric form has one decay rate, so a decay of
  0.7 carries 70 per cent of a day's effect to the next day
  [S11340]. Set wide ranges for TV or outdoor, narrow for search.
- Saturation: let the model fit a curve; reject a model where the
  next dirham on the biggest channel shows no diminishing return.
- Priors (Meridian): default priors are weak by design. Put a prior
  on ROI from a lift test only when the test was clean [S11342].
- Train and test: hold out the last 8 to 12 weeks and compare
  predicted with actual [judgment].
- Seeds: run twice with different seeds; a different story means the
  data cannot carry the question.

## Calibration

A model can fit well and be wrong about cause. Calibrate it with an
experiment: Robyn's guide names lift tests and geo experiments as
the way to establish true incrementality and feed it back into the
model [S11340]; Meridian takes past experiments as priors and has a
tool for geo experiments [S11342]. Rule: a channel with no
experiment behind it gets a wide range in the report and a test in
the plan. Link: [when to call a lift test][lift] and [geo test power][geo].

## Reading the result

Report a range per channel, never one number; show the baseline
share, the response curve and the budget shift tested at 10 to 20
per cent, not the model's full optimum [judgment]. Trap: moving the
whole budget to the channel with the best modelled ROI; a response
curve is true inside the spend range seen, not outside it.
Depart from a model when: under two years of data, a major tracking
or pricing change inside the window, or a client with one or two
paid channels. Then use a holdout or a before-after with controls.

## Choosing

- Eight paid and offline channels, three years of weekly data, a
  retailer with promotions. Fits: Robyn or Meridian with
  calibration. Does not fit: platform attribution alone. Near
  alternative: a lift test per channel, slower and costlier.
- Two channels (Meta and Google), 9 months. Fits: a geo or holdout
  test. Does not fit: a model, too few rows. Near alternative:
  blended cost per sale trend; weak on cause.
- National brand with geo variation across emirates. Fits: a
  geo-level Meridian model [S11342]. Does not fit: a national-only
  model. Near alternative: Robyn on national data, thinner.
- A vendor sells a "proprietary MMM" for a monthly fee. Fits:
  nothing until it shows the data, priors and out-of-sample check.
  Does not fit: a black box; near alternative: the open tools here.

Paid MMM vendors: needs the owner. Nothing is bought here.

[lift]: ../../frameworks/when-to-call-a-lift-test.md
[geo]: ../../frameworks/geo-test-power.md
