# Store KPIs and unit economics

Definitions of KPIs live in [measurement](../measurement/SKILL.md).
This file builds the order-level profit model that sets spend limits.

## The order waterfall (Rimal Roastery, assumptions marked)

Average order AED 138 treated as net of VAT; margin 58 per cent.

- Revenue AED 138.00
- Product cost AED 57.96 (42 per cent)
- Gross margin AED 80.04
- Card fee 2.9 per cent plus AED 1: AED 5.00 [S1]
- Shipping subsidy AED 12 and packaging AED 4 (assumed)
- Refused COD cost: 28 per cent of orders are COD and 14 per cent of
  those are refused: 3.9 per cent of orders at about AED 81 each is
  AED 3.17 per order (cost derived in [payments](payments.md))
- Contribution before ads: AED 55.87, which is 40.5 per cent of revenue

## Break-even and targets

- Break-even return on ad spend = revenue per order divided by
  contribution before ads: 138 / 55.87 = 2.47. Below it each ad
  dirham loses money on a first order.
- Blended marketing efficiency (revenue / all marketing spend): the
  target of 4 means AED 34.50 of marketing per order, leaving AED 21.37
  (15.5 per cent) of contribution after ads.
- Goal check: AED 400,000 a month is about 2,899 orders; at MER 4 that
  allows AED 100,000 of marketing, above the AED 35,000 media budget,
  so the budget is the binding limit, not the efficiency.
- Customer acquisition cost versus lifetime value: with a 34 per cent
  90-day repeat rate, one new customer is worth the first-order
  contribution plus 0.34 repeat orders at AED 55.87, about AED 74.9
  over 90 days; keep new-customer cost under that. [judgment]

## Marketplace and pay-later versions

Replace the card fee with the referral and fulfilment fees of the
channel ([marketplace listings](marketplace-listings.md)); add the
pay-later merchant fee from the provider's rate card ([payments](payments.md)).

## Reading results

1. Check the contribution model first when profit is poor, before
   touching ads.
2. If MER falls with stable ad efficiency: check average order, return
   or refusal rate and the discount depth.
3. If new-customer share falls: ads are harvesting existing demand.
4. Done when each report shows revenue, contribution after ads and
   ad spend by channel, with MER.

## Failure modes

- Platform-reported return on ad spend counts the same order twice.
  Reconcile with store orders. [judgment]
- Using revenue-based goals when stock, VAT and returns shift margin.
- Ignoring cash timing: pay-later and marketplaces pay on different
  schedules.

Guidance for marketers, not legal advice; confirm with the regulator
or counsel before acting.
