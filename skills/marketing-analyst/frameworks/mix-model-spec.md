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

## Meridian settings read 2026-12-14 [S14124][S14125]
Both pages are dated 28 October 2026. The default `ModelSpec` is:
`media_effects_dist` log-normal, `hill_before_adstock` False (adstock
first, then the Hill saturation), `max_lag` 8, `adstock_decay_spec`
geometric, `media_prior_type` ROI with the default ROI prior
`LogNormal(0.2, 0.9)` for a channel with no better prior, `knots` none
(one coefficient per period for a geo model, one knot for a national
model), no holdout, `enable_aks` False [S14124].
- **Max lag.** Smaller values improve convergence and runtime and lower
  variance; larger ones allow longer carry-over but the data often
  cannot estimate them. Advice: geometric 2 to 10 periods; binomial 4 to
  20; a mix 4 to 20 [S14125]. The earlier line "maximum lag of 8 weeks"
  is the default, not a recommendation for every channel.
- **Holdout.** The page recommends a train and test split; its example
  holds out 20 per cent of time periods at random per geo, and media
  stays in so adstock of later weeks is intact [S14124]. This differs
  from the "last 8 to 13 weeks" check above: use the end-of-series
  holdout to test forecasting, the random one to test fit; state which.
- **Calibration.** ROI can be calibrated with a prior set from
  experiments, with a calibration window per channel when the test
  period does not match the model's [S14124]. A newer geo-experiment
  tool for calibration is announced on the pages; do not plan on it
  until read.
- **Knots.** Few knots absorb less seasonality, so add event controls
  (Ramadan, Eid, sales); automatic knot selection exists but must be
  checked against the calendar.

## Decision rules
1. **Do not accept defaults silently.** Write each setting changed from
   the default, and the reason, in the model brief.
2. **Max lag by channel type**: short for search and social, longer for
   TV and outdoor, but never more than the data supports; compare 4
   and 8 and report both.
3. **Priors from tests** where any exist; the default ROI prior is the
   fallback and its width must be stated.
4. **Holdout twice**: end-of-series and random.
5. **Refuse a result** if the posterior equals the prior, or if the
   spend range seen is narrower than the change proposed.

## Traps
- Reading 8 weeks of carry-over as a fact about the channel.
- Letting knots absorb a Ramadan peak that belongs to a control.
- Accepting a model with great in-sample fit and a poor holdout.
- Quoting a single optimum from a Bayesian posterior.
- Mixing a lift-test ROI from one period into a different window.

## Choosing
- Meridian: fits a geo panel, or a national series with test priors and
  a team that can run Python; its compute spend needs the owner's yes.
- Robyn: fits an analyst who prefers its workflow; check that its
  version and docs are re-read before use.
- No model, a test ladder instead: fits an account with under about
  two years of weekly data or few channels
  ([media mix](media-mix-incrementality.md)).
- Geo holdout test: fits a single channel question; a model fits
  cross-channel allocation.
Choose by data length, geo detail and whether a test can calibrate.

Sources: [S227], [S228], [S14124], [S14125].
