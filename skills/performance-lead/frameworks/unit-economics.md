# Unit economics for targets and budgets

Verified: 2026-12-14 (Google Ads Target ROAS help [S15710] and the VAT
guidance PDF [S19] read that day).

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

## Turning the target into platform settings (Google Ads, read today)

- Target ROAS is a ratio written as a percentage: 2.58 break-even is
  258 per cent [S15710]. Set the target from the allowable CPA floor
  above, not from last month's ROAS, which Google offers as its own
  recommendation based on recent weeks [S15710].
- The value you send is the number the bid chases. Send contribution or
  at least order value net of VAT, and set values greater than 0;
  conversions with no value are not eligible [S15710]. Conversion value
  rules multiply value for a customer type, device or location, so a
  returning customer can be set below a new one [S15710].
- Minimum history: Search and Shopping 15 conversions in 30 days; Display
  15 with valid values; Demand Gen 50 in 35 days (10 in the last 7);
  Video action 30 in 30 days; App 10 a day [S15710]. Below it, use a
  count target (Target CPA) with a ceiling from the allowable CPA.
- The strategy can spend up to 2 times the average daily budget on a
  day; the month stays within the daily average over 30.4 days
  [S15710]. Tell the client before the first day.
- After a change in how value is reported, wait one to two conversion
  cycles before adopting the strategy [S15710].
- Google announced bidding-system changes for budget-limited Target CPA
  and Target ROAS campaigns from 17 August 2026, with a Bid Target
  Adjustment Tool [S15710]. Expect swings; check the page on the day.
- Existing bid adjustments are ignored by Target ROAS except a device
  adjustment of minus 100 per cent [S15710]. Do not quote a bid
  adjustment as a lever on such a campaign.

## Choosing

- First-order margin positive, repeat unproven: floor = break-even ROAS
  on the first order; allowable CPA with the 1.5 cushion. Does not fit:
  a payback built on repeat.
- Repeat on record, cash available: allowable CPA over the payback
  window; creation campaigns may sit below first-order break-even.
  Near alternative: a lower target on the retargeting line only.
- Few conversions (under the minimum above): Target CPA or manual
  bidding with a ceiling; set no ROAS target the data cannot support.
- Long sales cycle or offline close: cost per qualified lead and close
  rate, imported back as values (see the CRO pack's conversion
  counting); not first-click revenue.
- Capacity bound (diary full): zero marginal target; hold spend.

## More traps

- A target set above break-even "to be safe" starves volume; one set
  at break-even leaves no margin for refunds. Set at break-even plus the
  cushion, and review monthly.
- Mixing VAT bases: order value with VAT sent to the platform and
  contribution without VAT in the sheet.
- Judging a new strategy before its learning conversions have arrived.

## Failure modes

- Gross margin used as contribution margin: break-even comes out too
  low and the account over-spends.
- Platform-reported revenue used as the numerator. See
  [blended against platform](blended-vs-platform.md).
- Lifetime value built from a client's best cohort. Use the median
  cohort and show the range.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
