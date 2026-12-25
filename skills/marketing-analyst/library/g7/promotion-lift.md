# Price elasticity and promotion lift

Use when asked "did the sale work", "what if we cut price 10 percent",
or "how much was the Ramadan offer worth". Seasonality is in
[baselines and seasonality](../../frameworks/baselines-seasonality.md).

Decision rule: lift is sales during the promotion minus the baseline
that would have occurred, then net of pull-forward, cannibalisation and
margin; report profit lift in AED, not unit lift.

## Baseline and lift
- Rule: baseline = a forecast without the promotion from weeks outside
  promotions (same weekday and season), or a matched control store or
  product group. Lift = actual - baseline.
- Pull-forward: sales after the promotion dip as stock is bought early;
  measure 2 to 4 weeks after and net it. A "lift" followed by a dip of
  equal size is a transfer, not growth.
- Cannibalisation: sales taken from the brand's own products; read
  category totals, not only the promoted line.
- Halo: extra items bought with the promoted one
  ([basket analysis](basket-analysis.md)).
- Profit lift = (lift units x promo margin) - (baseline units x discount
  given away) - promotion cost. Subsidising baseline buyers is usually
  the largest cost.

## Price elasticity
- Rule: regress log units on log price with controls for season, trend
  and promotion flags; the price coefficient is the elasticity [S6207].
- Starting point: 52 or more weeks, price varied across a real range;
  report the interval.
- Depart: if price rarely changed, use a price test, not history.
- Traps: prices raised in peak months give a false inelastic result
  (reverse timing); competitor moves omitted; one price level only.
- Reading: below -1 (elastic), a price cut raises revenue; above -1
  (inelastic), a cut loses revenue. Margin decides profit.

## Choosing
- Control-store difference in differences ([causal methods](causal-methods.md)):
  fits chains with comparable outlets.
- Baseline forecast: fits a single online store.
- Regression elasticity: fits many price points over time.
- Price A/B test (shown randomly): fits online, where prices can be
  shown fairly; check consumer-protection rules with the client's
  adviser.

## Own run on 2026-12-13
statsmodels 0.15, 200 invented weekly points, true elasticity -1.8:
log-log OLS gave -1.73, interval -1.85 to -1.61, so a 10 percent cut
would lift units about 20 percent in range. Margin and halo were not
modelled.

Sources: [S6207], [S6206].
