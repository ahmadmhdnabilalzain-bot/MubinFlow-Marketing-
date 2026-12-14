# Response curves and marginal returns

Use to answer "where does the next dirham go" once there is a spend
history or a mix model. Model specification is in
[mix model spec](../../frameworks/mix-model-spec.md).

Decision rule: move budget from the channel with the lowest marginal
return to the one with the highest, in steps of 10 to 20 percent, and
only inside the spend range the data covers.

## Method
- Rule: returns flatten as spend rises. A Hill curve, response = max x
  s^S / (s^S + K^S), has a half-saturation point K and a shape S; an
  adstock term carries last week's effect forward [S6210], [S6211].
- Marginal return: the slope of the curve at the current spend, extra
  revenue per extra AED. Average ROAS is revenue over spend and always
  overstates the next dirham.
- Equalise: the best split has equal marginal return across channels,
  net of margin; stop where marginal return meets break-even
  (1 divided by gross margin).
- Starting point: 2 or more years of weekly data for a stable curve.
- Calibrate: tie the curve to a geo or lift test result where one
  exists; an uncalibrated curve is a hypothesis [S6210], [S6211].

## Traps
- Extrapolating: a curve fitted on AED 20,000 to 60,000 a month says
  nothing about AED 150,000.
- Confusing a flat curve with a bad channel; it may be saturated at
  that audience size, not poor.
- Ignoring carry-over: brand and video effects run for weeks.
- Reading one run: report the curve band (several runs or posterior
  draws), not a line.

## Choosing
- Hill curve from a mix model: fits 3 or more channels, long history.
- Single-channel spend ladder (step spend up in geo cells): fits a big
  channel where history shows only one level.
- Platform "diminishing returns" reports: a hint only; they use
  platform attribution.
- Rule-of-thumb moves (10 to 20 percent steps): fits any case without a
  model, with a before-and-after check.

## Own run on 2026-12-13
numpy: Hill curve, max 300, K 120, S 1.5 (units: AED thousand a week,
invented). Marginal return per extra AED 1 thousand: 1.50 at spend 50,
1.10 at 100, 0.49 at 200, 0.24 at 300. Average return at 200 is 1.02
against a marginal 0.49: the average overstates the next dirham twofold.

Sources: [S6210], [S6211].
