# Unit economics for targets and budgets

Use this before any target, budget or scale decision. The definitions
(contribution per order, break-even return on ad spend, payback,
lifetime value, blended efficiency) and their method live in the
measurement pack: read its unit economics file through
[the measurement pack](../../measurement/SKILL.md) and use its names.
Everything here is how the Performance Lead turns those numbers into a
target. Break-even is on contribution, never on gross margin.

## What this file adds

1. **VAT basis.** The UAE standard VAT rate is 5 per cent [S19]. Ask
   whether the client's order values include VAT; a VAT-inclusive value
   is divided by 1.05 before any target is set. One wrong basis moves
   every target by 5 per cent.
2. **Allowable CPA.** Contribution over the payback window, divided
   by a cushion: 1.5 when repeat behaviour is unproven, 1.2 when the
   client's own reorder rate is on record [judgment].
3. **Goal check.** Goal conversions times allowable CPA against the
   budget: can the money buy the goal at a cost that pays back?
4. **Another market.** A market outside the UAE is outside the agency's
   scope: say so and pass it to the account manager.
5. **Floor.** The break-even return is the floor for a first-order
   channel; a creation channel may sit under it only while the
   repeat contribution inside the window clears it.

## Procedure

1. Collect price, cost lines per order, refusal or no-show rate and
   repeat rate from the client's finance data or the fixture file. Done
   when each line is a number with a source or an "assumption" label.
2. Compute contribution and break-even with the measurement pack's
   definitions. Done when break-even ROAS is written to two decimals
   with the arithmetic.
3. Compute allowable CPA and the new-customer ROAS floor. Done when
   both appear in the `budget-allocation` assumptions rows.
4. Compare with the client's goal. A goal CPA above allowable loses
   money; far below allowable leaves growth unbought.

## Worked example: Rimal Roastery (fictional)

Fixture costs per order: goods AED 57.96, card fee AED 5.00, delivery
AED 12, packaging AED 4, and AED 5.45 an order for refused
cash-on-delivery orders (28 per cent of orders on cash, 14 per cent of
those refused). Average order AED 138.

- Contribution before advertising: AED 53.59 (38.8 per cent).
- Break-even ROAS: 138 / 53.59 = 2.58.
- Ninety-day contribution per new customer: 34 per cent reorder within
  90 days, so 1.34 x 53.59 = AED 71.81.
- Allowable CPA with the 1.2 cushion: 71.81 / 1.2 = AED 59.84, a
  new-customer ROAS floor of 138 / 59.84 = 2.31.
- A creation campaign at first-order ROAS 2.1 loses on the first order
  but returns 2.1 x 1.34 = 2.81 over 90 days, above 2.58: accept it
  with the cash to wait.

The founder's goal is blended efficiency (revenue over all marketing
spend) of at least 4. That is an average across new and returning
buyers; it does not say what a new customer may cost.

## Worked example: Sahaab Skin Clinic (fictional)

Fixture: of booked consultations 72 per cent attend and 48 per cent of
those buy a treatment; twelve-month patient value AED 4,200; gross
margin on treatments 60 per cent; ceiling AED 260 per booked
consultation.

- Expected twelve-month contribution per booked consultation:
  0.72 x 0.48 x 4,200 x 0.60 = AED 871 (before the cost of delivering
  the consultation itself; use the clinic's figure when known).
- Ratio to the ceiling: 871 / 260 = 3.4. The ceiling is sound, but
  payback sits in the treatment course, so the clinic must carry the
  cash for months.

## When the standard method is wrong

- Services with long sales cycles (Tharwa Advisory): measure CPA at the
  stage the client calls a qualified lead and use the close rate; with
  gross margin 52 per cent and 22 per cent of qualified leads becoming
  clients, the cost per client is 900 / 0.22 = AED 4,091
  ([strategy review example](../worked/tharwa-strategy-review.md)).
- Capacity-bound businesses (Daleel Home Care): allowable CPA is a
  ceiling, but technician hours bind first; when the diary is full the
  right marginal spend is zero.
- Clients who cannot supply costs: compute at both ends of the range
  they will state and set the target at the worse end until real
  data arrives.
- Subscriptions: value comes from retention; use the observed monthly
  churn, not a plan length.

## Failure modes

- Gross margin used as contribution margin: break-even comes out too
  low and the account over-spends.
- Platform-reported revenue used as the numerator. See
  [blended against platform](blended-vs-platform.md).
- Lifetime value built from a client's best cohort. Use the median
  cohort and show the range.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
