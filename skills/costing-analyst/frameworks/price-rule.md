# Price rule: sheet x 5, no discount (margin, K01 and K09)

Two different things share the word "margin". Keep them apart.

## 1. The price rule (this pack)
Selling price = the cost sheet total x 5, rounded up to AED 10. There
is no minimum package price (owner, LEDGER 4ch, 4cl). The costing
analyst sets no margin of its own and adds no floor to a sheet. A
small package prices small.

## 2. No discount (owner, LEDGER 4ch, 4bh)
The engine refuses every discount, so no check can be used as a limit
to discount up to. No fee review, retention offer or "special price"
changes a price either. `packages/engine/src/marketing/proposal-discount.ts`
is a refusal [S14]; read it as one, never as a number to stay above.
A request for a lower price is answered with a smaller package at its
own sheet x 5 ([ladder](price-ladder-and-cuts.md)).

Test: "the client wants 10% off for a year's commitment". The answer is
no. Offer the package the client can afford, priced from its own sheet.

At x 5 the margin is 80% of price (cost is one fifth of price).

## Reading the margin afterwards
Margin = price minus cost, over price. The engine's
`agency-margin.ts` returns it by piece and client, adding to the
month's total to the fil; a cost of another client, a bad price or a
double sale is refused. Use it at the monthly check
([variance](../playbooks/monthly-variance-check.md)): sheet cost
against actual cost, then margin on actual cost. Report to the
Operations Manager and Managing Director; the owner decides what
follows (a price change, a package change).

## Worked
Sheet total AED 843.06; price 4,220. Margin on the sheet: (4,220 -
843.06) / 4,220 = 80.0%. A month's actual cost of AED 1,000 gives
(4,220 - 1,000) / 4,220 = 76.3%. Say so; change nothing alone.

Guidance for the agency's pricing, not legal or tax advice.
