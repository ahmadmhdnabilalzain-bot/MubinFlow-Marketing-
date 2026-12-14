# Framework: writing a mix-model specification

Verified: 2026-12-11.

## When to use
A mix model is on the table (budget split, "what if we cut X") and
you must say what goes in, what it can carry and what the output may
claim. Method choice is in
[measurement method](../playbooks/measurement-method.md); the lighter
reasoning is in [media mix](media-mix-incrementality.md).

## What the model is
A regression on a time panel: outcome = baseline + seasonality +
events + price + media effects. Open tools (Meridian, Robyn) fit it in
a Bayesian or regularised way and accept test results as priors
[S227][S228]. It shows association adjusted for what you control for,
not cause.

## The specification, line by line
1. **Outcome:** sales in AED, logged, at the grain of geo and week
   where geo data exists. More rows carry more information [S227].
2. **Trend and seasonality:** a smooth trend (knots) and a yearly
   cycle by weeks.
3. **Event controls:** Ramadan, Eid al-Fitr, Eid al-Adha, each sale,
   each promotion, school terms, and any stock-out as its own
   control (the weeks when product was missing). Dates moved to the
   year's own calendar ([baselines](baselines-seasonality.md)).
4. **Price** and competitor price if known.
5. **Media, per channel:** an adstock (carry-over; Meridian's default
   is geometric with a maximum lag of 8 weeks [S228]) and a
   saturation curve (diminishing returns). Spend, or impressions
   where spend is a poor guide.
6. **Organic and non-media drivers:** brand query volume as a control
   so brand-interest demand is not credited to ads [S227].
7. **Priors:** ROI prior per channel, centred on test results where
   they exist and wide where they do not [S228]. Write each prior
   and its source in the brief.

## Parameters against data
Count the free parameters before fitting. Per channel: an effect, a
carry-over rate and a saturation shape, so three. Nine channels is
27, plus trend, seasonality, events, price and controls (say 15
more). A national weekly series of 156 weeks has 156 data points for
about 42 parameters: too thin, and the model will fit noise. Fixes,
in order: geo-level data (16 cities x 156 weeks = 2,496 rows); merge
small channels; fix carry-over from tests or category knowledge;
shorter list of channels; priors from lift tests.

## Checks before any result is shown
- **Collinearity:** correlation of each channel's spend with the
  event index and with other channels. Above about 0.8 the model
  cannot separate them `[judgment]`. Outdoor flighted only in peaks
  correlates 0.93 with the Ramadan and sale index: its ROI is
  confounded, so widen its prior or test it.
- **Reverse causality:** spend that follows demand (brand search is
  raised when people search more) looks like a strong channel or a
  reversed one; this is cause 2 of 3 in step 6a of
  [measurement method](../playbooks/measurement-method.md).
- **A wrong sign has three causes** (read in that step): (1)
  collinearity: correlate the channel with the event index and the
  other channels, widen its prior or test it; (2) reverse causation:
  add query volume or the demand proxy as a control, trust a lift
  test over the coefficient; (3) omitted drivers: list price,
  promotions, Ramadan and Eid, stock, and add the missing ones.
- **Holdout fit:** hold out the last 8 to 13 weeks; error on them
  must be near the in-sample error.
- **Prior against posterior:** where they match, the data said
  nothing; report the prior as the answer and say so.
- **Convergence** (R-hat near 1) and residual autocorrelation.
- **Observed range:** never read a curve beyond the spend levels the
  data covers.

## Output
Per channel: ROI with its interval, the saturation curve across
observed spend, and a ranking by overlap of intervals. Budget
scenarios show ranges, never a single optimum. A move bigger than
what the data saw waits for a test. The statement is "association
adjusted for controls", with the design named.

## Failure modes
- Handing over point ROIs without intervals.
- A 30% budget move on a model whose key channel is confounded.
- Fitting nine channels on 156 national weeks.
