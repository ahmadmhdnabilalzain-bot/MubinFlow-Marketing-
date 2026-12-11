# Break-even incremental share and saturation

Verified: 2026-12-11

Use before a geo or lift test, and before moving money between lines. It
turns "does it work?" into "what share of orders must it cause to pay?".
Pairs with [break-even](break-even.md) and
[geo test design](geo-test-design.md).

## Break-even incremental share

Spend on a line pays for itself when the orders it causes, times their
contribution, equal the spend. So:

    incremental orders needed = spend / contribution per order
    break-even share = incremental orders needed / all orders in the window

Worked (Badr & Co: contribution AED 120 an order, about 3,700 online
orders a week):
- Meta prospecting AED 60,000 a week: 60,000 / 120 = 500 orders a week,
  13.5% of 3,700. If switching it off would lose fewer than 500 orders a
  week, it loses money on the first order.
- Brand search and retargeting AED 24,000 a week: 24,000 / 120 = 200
  orders, 5.4% of 3,700.

Add store sales that the loyalty ID links to ads; the denominator then
grows and the share falls. Count only the linked sales, as the unlinked
42% cannot be tied to anyone.

The share is the bar a test must clear. A line the platform shows at 9.4
and a line shown at 2.1 each need to be tested against their own bar; the
platform figure is a hint about attribution, not about cause.

## Why platform return and finance return differ

Platform 5.8 against finance 2.6 comes from two things: overlap (two
platforms claim the same order, so claims sum above orders) and captured
demand (brand and retargeting meet people already on their way). Never add
platform returns; reconcile each line to orders.

## Saturation: why average return is not marginal return

More money into one line buys worse results than the average. A rough
response curve is [judgment]:

    results = a x spend^b       (b between 0.3 and 0.7)
    marginal return = b x average return

At b = 0.5 the next dirham earns about half the average. Worked: moving
AED 2.8m into brand and retargeting that now spend AED 1.25m a year is
+224% (2.8 / 1.248). Those pools are limited by how many people search the
brand or have visited the shop; at 3.24 times the spend, results grow by
3.24^0.5 = 1.8 times, so the extra AED 2.8m buys about 0.8 of the old
results, not 2.24 times. Meanwhile AED 2.8m is 90% of the annual Meta
prospecting spend (AED 3.12m), so the other line loses nearly all its
reach and the brand pool it feeds shrinks.

## Rule for moving money

Move in steps (about 15% of the line, staged as a test), read the next
period against the break-even share, then step again. The money move is
the client's release; the agent proposes, never moves it.
