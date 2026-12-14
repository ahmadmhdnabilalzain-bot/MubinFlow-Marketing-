# Example: Sahm Home Goods, whether to model (fictional)

Verified: 2026-12-14. Sahm Home Goods is a fictional furniture
retailer with six showrooms in the UAE and an online shop. It spends
AED 180,000 a month across Meta, Google, creator posts, outdoor and
radio, and has 31 months of weekly sales and spend.

## The brief

The finance lead asks whether to move AED 30,000 a month from outdoor
to search. Platforms each claim the sales.

## The read

- History: 31 months is about 135 weekly rows, but Robyn's
  guide wants two years of weekly data at least and 10 rows per
  variable [S11340]. Six media channels plus four controls is 10
  variables: 100 rows needed, 135 available. Go, with merged
  channels (creator and Meta in one "social" variable).
- Meridian's rule is two years for geo-level models and three for
  national [S11342]. Sahm has national data only and 2.6 years: below
  the national guidance. So the Meridian run is labelled
  indicative, and the Robyn run carries the decision with a ranged
  answer.
- Events: a shopping-festival promotion each year and a price rise
  in month 19; both entered as controls. The agent builds the
  holiday table from the client's calendar.
- Calibration: one radio-off test in one emirate, 6 weeks, exists.
  It is used as a calibration point for radio only.
- Result (simulated here, not real data): outdoor shows a flat
  response curve above its current level; search shows a rising
  curve with a wide range.

## Decision

Move AED 10,000, not 30,000: a 10 per cent step inside the spend
range seen, then a 6-week geo test on search before moving more.

## Choosing, written down

- Chosen: model plus staged shift. Why not "move AED 30,000 now":
  the search range is wide and the move is outside the history.
  Why not "test only": the finance lead needs a decision this
  quarter, and the model narrows the test.
- Not chosen: Meridian alone, because the history is under the
  national guidance. Not chosen: platform attribution, because the
  six platforms add to more than 100 per cent of sales.
