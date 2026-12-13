# Store KPIs and unit economics

KPI names and definitions, and the method (contribution, break-even,
payback, lifetime value), live in the unit economics file of the
[measurement](../measurement/SKILL.md) pack. This file applies the
method to a store's order and defines nothing again.

## The order waterfall (Rimal Roastery, costs from the fixture file)

Average order AED 138 treated as net of VAT (an assumption); gross
margin 58 per cent.

- Revenue AED 138.00
- Product cost AED 57.96 (42 per cent)
- Gross margin AED 80.04
- Card fee 2.9 per cent plus AED 1: AED 5.00 [S1]
- Delivery AED 12 and packaging AED 4
- Refused COD cost: 28 per cent of orders are COD and 14 per cent of
  those are refused: 3.92 per cent of orders at AED 138.96 each (both
  shipping legs, handling, wasted ad spend and the lost coffee, derived
  in [payments](payments.md)) is AED 5.45 per order
- Contribution before ads: AED 53.59, which is 38.8 per cent of revenue
- Simplification: figures are per order placed; a refused order earns no
  revenue, so true contribution on delivered orders is a little lower.

## Break-even and targets

- Break-even return on ad spend, by the method in measurement, is
  138 / 53.59 = 2.58.
- Blended marketing efficiency (as defined in measurement): the
  target of 4 means AED 34.50 of marketing per order, leaving AED 19.09
  (13.8 per cent) of contribution after ads.
- Goal check: AED 400,000 a month is about 2,899 orders; at MER 4 that
  allows AED 100,000 of marketing, above the AED 35,000 media budget,
  so the budget is the binding limit, not the efficiency.
- Customer acquisition cost versus lifetime value: with a 34 per cent
  90-day repeat rate, one new customer is worth the first-order
  contribution plus 0.34 repeat orders at AED 53.59, about AED 71.8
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

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
