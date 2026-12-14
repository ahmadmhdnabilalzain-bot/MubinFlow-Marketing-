# Shipping thresholds and delivery messaging

Verified: 2026-12-14. Baymard pages re-read that day: extra costs lead
the abandonment reasons at 40% [S5526]; 32% of sites show free shipping
only in a banner, and as many as 27% of users missed it in testing
[S5528]; 43% of sites show no estimated shipping cost on the product
page, and 21% of US shoppers abandoned a recent order for not seeing the
total up front [S18136]. The samples are mainly US sites and shoppers:
read them as a checklist and check the UAE shop's own recordings.

Use when carts are abandoned at the shipping step, when a free-delivery
threshold is being set or changed, or when same-day and next-day promises
appear on pages. Payment methods and cash on delivery are in [wallet and BNPL
tests](../../frameworks/wallet-and-bnpl-tests.md); the checkout itself in
[checkout](../../../ecommerce/checkout.md).

Decision rule: show the delivery cost and the free-delivery threshold
before the cart, in the product page and cart; never first at the
last step.

Map: where cost appears from "Show cost early"; thresholds from
"Setting a threshold"; promises from "Delivery promises"; testing
from "Tests"; choice from "Choosing".

## Show cost early

Extra costs (shipping, tax, fees) are the leading reason people
abandon a checkout, about 40 percent in the large-sample survey [S5526].
Show an estimated delivery cost on the product page, with the
free-delivery threshold beside it [S5527]. Free shipping shown only
in a site-wide banner is missed or misread: 32 percent of sites got
this wrong, and users who find a fee later are upset [S5528]. State the
cost on the product page and in the cart, not only in a banner.

## Setting a threshold

1. Pull 90 days of orders and compute the median and the 75th
   percentile of basket value, and the cost to ship each.
2. Start the threshold at about 15 to 25 percent above the median
   basket [judgment], so some baskets are close.
3. Check contribution: at the threshold, margin after delivery cost
   must stay at or above the floor the owner set. Delivery cost per
   emirate differs; use the real carrier table.
4. Show progress: "Add AED 40 to get free delivery" in the cart, with
   products near that price.
5. Test the threshold as a revenue-per-visitor and margin-per-order
   test with a guardrail on return rate.
Depart: a catalogue of high-priced items (over AED 800 baskets):
free delivery on all orders; a threshold only adds friction.
Trap: raising the threshold and reading the higher average order value
as a win while orders per visitor fall; measure per visitor.

## Delivery promises

1. State delivery as a date or a window by emirate ("Tomorrow in Dubai,
   2 to 3 days elsewhere"), not "fast delivery".
2. A cut-off time ("order by 2 pm") works only if it is true; check
   with the warehouse and do not show it on days off or Friday if
   the rule changes.
3. Same-day: show only for postcodes or areas served; state the fee.
4. Cash on delivery: state any fee and limit on the same line ([wallet
   tests](../../frameworks/wallet-and-bnpl-tests.md)).
5. Returns and collection point: a short line beside the button.
6. Peak seasons (Ramadan, White Friday, national holidays): change the
   promise before the peak, with the date of the last order for
   delivery.
7. Do not promise what the carrier cannot keep; a missed promise costs a repeat
   order ([claims cross-check](../../frameworks/claims-cross-check.md)).

## Tests

- Delivery cost on the product page versus only at the cart: primary
  metric: checkout start rate; guardrail: add to cart rate.
- Threshold progress bar: primary: revenue per visitor.
- Cut-off clock: primary: conversion before the cut-off hour; guardrail:
  delivery success rate. Size from [test
  statistics](../../frameworks/test-statistics.md); a store under 1,500 orders
  a month tests only one of these at a time, or reads sequentially.

## Choosing

- Early cost display: fits any store with a delivery fee; nearly
  always a win, so ship and track.
- Threshold with bar: fits mid-priced baskets, where a small add
  makes sense; not luxury baskets.
- Flat free delivery: fits high-margin or high-basket stores and a
  strong repeat-purchase model.
- Same-day promise: fits a client with its own delivery fleet or a
  trusted partner; not a promise to make by hope.
Failure modes: a promise shown in the ad that the page does not repeat;
an estimate that jumps at checkout. First check on cart abandonment: is
the number on the page the number the buyer pays?
