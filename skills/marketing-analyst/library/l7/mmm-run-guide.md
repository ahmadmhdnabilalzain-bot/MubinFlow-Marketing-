# Run guide: Robyn and Meridian

Use after the model is specified in
[mix model spec](../../frameworks/mix-model-spec.md) and you must run
one. Choosing MMM at all is in
[media mix and incrementality](../../frameworks/media-mix-incrementality.md).

Decision rule: run an MMM only with at least two years of weekly data
and one test or holdout to calibrate it; with less, say the model is
indicative and give ranges, not a budget order.

## Data
- Weekly rows, two years or more; with monthly data collect 4 to 5
  years [S9610].
- One independent variable for every 10 observations; 104 weeks allow
  about 10 variables [S9610].
- Paid media variables get adstock and saturation; organic ones
  (newsletter, posts) carry over without spend [S9610].
- Add trend, season, UAE events (Ramadan, Eid, Dubai Shopping Festival,
  White Friday) as variables, and price or promotion.

## Robyn (R, open source)
- Adstock: geometric (theta, fixed decay) or Weibull CDF or PDF
  (shape, scale); suggested bounds for Weibull: scale 0 to 0.1, shape
  0.0001 to 10 [S9610].
- Saturation: Hill function, alpha 0.5 to 3, gamma 0.3 to 1 [S9610].
- Ridge regression handles correlated channels; Nevergrad searches
  hyperparameters; pick from the Pareto set by error and decomposition
  [S9610].
- Calibrate with experiment results; the vendor calls it the best way
  to choose among models [S9610].

## Meridian (Python, open source)
- Bayesian MMM from Google; supports reach and frequency inputs,
  query volume as an organic-demand control, and GeoX experiment
  results as priors [S9611].
- Check hardware: sampling is slow without a GPU; run time and cost
  need the owner if cloud compute is used.

## Check any run
Out-of-sample error on the last 8 weeks; sign of every coefficient;
channel shares against spend shares; response curves against the last
spend range; stability when 8 weeks are removed.

## Traps
- Taking the lowest-error model whose TV effect is negative.
- Reading a curve beyond the spend ever tried.
- Running with one spend level for a channel: no variation, no effect.

## Choosing
- Robyn: fits a team that knows R and wants a Pareto set; not for a
  reader who cannot check hyperparameters.
- Meridian: fits Bayesian priors from tests and reach data; needs
  Python and compute.
- Simple regression ([regression](../g7/regression.md)): fits two or
  three channels and a short history.
- Geo test: fits "does this channel cause sales"; an MMM cannot replace
  it.

Not run here: no R in this environment and Meridian was not installed
(its GitHub page was refused); both follow the vendor pages above.

Sources: [S9610], [S9611], [S9616].
