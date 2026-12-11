# Price rule and discount floor (margin, K01 and K09)

Two different things share the word "margin". Keep them apart.

## 1. The price rule (this pack)
Selling price = the cost sheet total x 5, rounded up to AED 10. There
is no minimum package price (owner, LEDGER 4ch, 4cl). The costing
analyst sets no margin of its own and adds no floor to a sheet. A
small package prices small.

## 2. The discount floor (the engine, the owner's number) [S14]
`packages/engine/src/marketing/proposal-discount.ts` holds something
else: a margin floor that the owner sets, in basis points of price
over cost. A discount is refused when the new price would put the
margin under that floor, and the refusal names the most that could be
given. The engine invents no floor; with none set it refuses. The
floor limits a discount the owner allows. It is not a minimum price
and it never raises a price.

At x 5 the margin is 80% of price (cost is one fifth of price), so a
floor only bites when a discount is large.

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
Sheet total AED 439.88; price 2,200. Margin on the sheet: (2,200 -
439.88) / 2,200 = 80.0%. A month's actual cost of AED 520 gives
(2,200 - 520) / 2,200 = 76.4%. Say so; change nothing alone.

Guidance for the agency's pricing, not legal or tax advice.
