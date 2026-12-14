# Break-even incremental share and saturation

Verified: 2026-12-14

Use before a geo or lift test, and before moving money between lines. It
turns "does it work?" into "what share of orders must it cause to pay?".
Pairs with [break-even](break-even.md) and
[geo test design](geo-test-design.md).

## Break-even incremental share

Spend on a line pays for itself when the orders it causes, times their
contribution, equal the spend. So:

    incremental orders needed = spend / contribution per order
    break-even share = incremental orders needed / all orders in the window

Worked (Khayal Furniture, invented: contribution AED 160 an order, about
2,400 online orders a week):
- Meta prospecting AED 45,000 a week: 45,000 / 160 = 281 orders a week,
  11.7% of 2,400. If switching it off would lose fewer than 281 orders a
  week, it loses money on the first order.
- Brand search and retargeting AED 18,000 a week: 18,000 / 160 = 113
  orders, 4.7% of 2,400.

Add store sales that the loyalty ID links to ads; the denominator then
grows and the share falls. Count only the linked sales, as the unlinked
share (36% where 64% are linked) cannot be tied to anyone.

The share is the bar a test must clear. A line the platform shows at 10.2
and a line shown at 2.4 each need to be tested against their own bar; the
platform figure is a hint about attribution, not about cause.

## Why platform return and finance return differ

Platform 6.4 against finance 2.9 comes from two things: overlap (two
platforms claim the same order, so claims sum above orders) and captured
demand (brand and retargeting meet people already on their way). Never add
platform returns; reconcile each line to orders.

## Saturation: why average return is not marginal return

More money into one line buys worse results than the average. A rough
response curve is [judgment]:

    results = a x spend^b       (b between 0.3 and 0.7)
    marginal return = b x average return

At b = 0.5 the next dirham earns about half the average. Worked: moving
AED 1.5m into brand and retargeting that now spend AED 0.936m a year is
+160% (1.5 / 0.936). Those pools are limited by how many people search
the brand or have visited the shop; at 2.6 times the spend, results grow
by 2.6^0.5 = 1.61 times, so the extra AED 1.5m buys about 0.61 of the old
results, not 1.6 times. Meanwhile AED 1.5m is 64% of the annual Meta
prospecting spend (AED 2.34m), so the other line loses most of its reach
and the brand pool it feeds shrinks. Method: new spend over old, to the
power b, less one.

## Rule for moving money

Move in steps (about 15% of the line, staged as a test), read the next
period against the break-even share, then step again. The money move is
the client's release; the agent proposes, never moves it.

## Traps

1. Using the platform's attributed orders as the denominator.
2. Testing a line whose break-even share is below the test's noise;
   the answer would be luck.
3. Treating b = 0.5 as measured; it is a starting guess [judgment]
   until two spend levels have been observed.

## Choosing

- Break-even share first: fits any move over about 15% of a line.
  Skip it for a change under 5%, where a normal reading is enough.
- Geo or lift test next: fits a share the client cannot judge by eye
  (4% to 12%). A line above 30% needs no test to know it matters.
- Staged 15% steps: fit a client who must release each move. A single
  jump fits only a reversible test with a stop date.
