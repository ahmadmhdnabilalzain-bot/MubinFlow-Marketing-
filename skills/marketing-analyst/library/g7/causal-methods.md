# Causal inference: difference in differences, synthetic control

Use when a campaign, price change or store opening happened without a
randomised test and the client asks what it caused. Designed geo tests
are in
[media mix and incrementality](../../frameworks/media-mix-incrementality.md).

Decision rule: pick the method by the control you have: a comparable
untreated group with parallel pre-trends gives difference in
differences (DiD); many candidate controls and one treated unit give
synthetic control or CausalImpact; none gives only a before-and-after
read, labelled as such.

## Difference in differences
- Rule: effect = (treated after - treated before) - (control after -
  control before), fitted as y ~ treated x post with robust errors.
- Needs: parallel trends. Check 8 or more pre-weeks: plot both lines and
  test the pre-period slope gap; if lines diverge before launch, DiD is
  unsafe.
- Starting point: weekly data, 8 pre and 4 or more post weeks, controls
  chosen before looking at results. Cluster errors by unit when you have
  several geos.
- Trap: a control hit by the same campaign (spillover) or by its own
  event (a competitor sale) in the post period.

## Synthetic control and CausalImpact
- Rule: build the counterfactual for the treated unit from a weighted mix
  of untreated units or covariate series that tracked it before launch
  [S6201], [S6219].
- Needs: a long, stable pre-period (30 or more points), controls not
  affected by the intervention, and a relationship that holds after.
- Read the output as an effect with an interval; if the interval spans
  zero, say "not shown" [S6201].
- Trap: choosing controls after seeing the answer; using the brand's own
  other channels as controls when they also respond to the campaign.
- Placebo test: apply the method to a date with no intervention or to an
  untreated unit; a "lift" there means the method is unreliable.

## Choosing
- DiD: fits two or three similar emirates or store groups, a clear start
  date; does not fit a single unique brand-wide launch.
- Synthetic control or CausalImpact: fits one treated market with many
  untreated comparators; does not fit short history.
- Geo experiment: fits when you can still choose which areas are held
  out; start there when planning ahead.
- Before and after only: fits no control; call it an association.

## Own run on 2026-12-13
statsmodels OLS with HC1 on invented weekly orders, Dubai treated and
Sharjah control, 12 weeks, launch at week 9, true lift 60: DiD 70.5
orders per week, interval 36.8 to 104.1. The interval covers the truth
and is wide; 12 weeks is thin. Pre-period slopes were 3.0 and 4.0 per
week: close enough to proceed, with a note. CausalImpact (R) not run
here: R not installed; method taken from its vignette [S6201].

Sources: [S6201], [S6207], [S6219], [S6221].
