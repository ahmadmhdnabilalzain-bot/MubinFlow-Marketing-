# Price rule: no price in the cost pack, no discount

> Parked (LEDGER 4qq, 4qs, 4qy): pricing is parked. This pack holds no
> price, no fee and no margin. The owner sets the amount later, once the
> actual cost of making is known; the client pays it in full in advance,
> with no deposit.

## The only prices told (4ro, 4vf)
Selling prices live in one table, set by the owner. Today none is set
(5ca): every order says `price not set yet`, the client reads that the
price is shown before they pay, and nothing reads 0 or "free". A price
is told only once the table holds it. No VAT; ad spend is the client's
own.
The agency sends no quote; the price is shown and paid in full.

## What this pack does

It works out the cost of making a package, in USD, from dated provider
prices ([two-part costing](two-part-costing.md), [method and
formula](method-and-formula.md)). The cost is information for the
owner, who decides the price. Cost never sets a price (4ml): no sheet
multiplies cost by a number, adds a floor, or works out a margin.

An asked-for price is answered "the owner sets it". Nothing is guessed,
and no figure is offered to a client from this pack.

## No discount (owner, LEDGER 4bh, 4ml)

The engine refuses every discount, so nothing here is a limit to
discount towards. No fee review, retention offer or "special price"
changes a price. A request for a lower price is answered with a
smaller package, never a lower price ([ladder](price-ladder-and-cuts.md)).

## After a price exists

When the owner has set prices, the monthly check compares the sheet's
cost with the actual cost ([variance](../playbooks/monthly-variance-check.md))
and reports to the Operations Manager and the Managing Director; the
owner decides what follows. This file then gains the rule that the
owner gives.

## Choosing

- A price is asked for: the owner sets it. The owner may see the cost
  of making; a client is told only that the price is shown before
  paying.
- A lower price is asked for: a smaller package; never a discount.
- A margin or a floor is asked for on the sheet: refused (4cl, 4ml);
  the sheet is a cost.
