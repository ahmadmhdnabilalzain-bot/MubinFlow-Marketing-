# Statistical anomaly detection

Use to turn "this number looks off" into a rule that alerts rarely and
catches real breaks. Thresholds and routing are in
[anomaly alerts](../../playbooks/anomaly-alerts.md); baselines are in
[baselines and seasonality](../../frameworks/baselines-seasonality.md).

Decision rule: compare each day with its own expected value (same
weekday, trend removed), score the gap with a robust z-score, and alert
only when two checks agree: size beyond 3.5 robust z and a business
floor in AED or leads.

## Methods
- Control chart: centre line at the long mean, limits at 3 standard
  deviations; a point outside is a signal of an assignable cause
  [S6204]. Fits flat, steady series such as daily cost per lead in a
  mature account.
- Seasonal residual: remove weekday pattern and trend (STL, or the
  weekday median), then score residuals [S6206]. Starting point for any
  UAE series with a weekend shape; use the client's own working week.
- Run rules (extra signals): eight points in a row on one side of the
  centre; two of three beyond 2 sigma. They catch slow drifts that no
  single point shows [S6204].
- Robust limits: use median and scaled MAD, not mean and standard
  deviation, once past outliers are in the history [S6205].

## Calendar guard
- Remove or model Ramadan, Eid, UAE National Day and sale days as known
  events; otherwise every holiday is an alert. Mark them in a calendar
  table and score against the same event type last year or last week.

## Traps
- Training on a window that contains the incident: the limit widens and
  hides it. Exclude confirmed incidents.
- Alert fatigue: 3 sigma on 30 daily series gives a false alert about
  every 12 days by chance alone (30 x 0.0027 = 0.08 per day). Add the
  business floor and group alerts per client.
- Low counts: a day of 3 leads cannot be scored by z; use a Poisson
  interval.

## Choosing
- Control chart: fits stable, high-volume KPIs; not seasonal ones.
- Seasonal residual: fits traffic, spend, orders; needs 8 or more weeks.
- Forecast interval from a model: fits when trend and promotions are
  modelled ([forecast](../../playbooks/forecast-and-pacing.md)).
- Threshold on percentage change: fits only as a floor beside the above.

## Own run on 2026-12-13
numpy: 112 invented days with a weekday pattern and noise sd 25; one
planted drop of 260 on day 100. Weekday-median residuals with robust
z above 3.5 flagged day 100 and one other (day 89, noise); a business
floor removed day 89. Two checks agreeing cut the false alert.

Sources: [S6204], [S6205], [S6206].
