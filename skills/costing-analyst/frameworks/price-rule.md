# Price rule: sheet x 5, no discount (margin, K01 and K09)

Two different things share the word "margin". Keep them apart.

## 1. The price rule (this pack)
Selling price = the cost sheet total x 5, rounded up to AED 10. There
is no minimum package price (owner, LEDGER 4ch, 4cl). The costing
analyst sets no margin of its own and adds no floor to a sheet. A
small package prices small.

Exception (owner, LEDGER 4hj): the two social packages sell at fixed
prices, AED 5,000 and 8,000 a month, no VAT charged. Cost is worked out to
show the margin and flag a plan over half the price
([two-part costing](two-part-costing.md)); it does not set the price.

Exception (owner, LEDGER 4ho, 4hq): these services also sell at fixed
prices, plain AED with no VAT, replacing x 5: SEO (search engine
optimisation) and GEO (generative engine optimisation, being named
and cited in AI answers) 1,500 a month; scheduling 800 a month; paid
ads management 3,000 a month with the daily comment and DM replies
included (ad spend apart, 4hn); logo package (logo, three card
drafts, company stamp) 1,500 once; website 2,000 once; Cloudflare
hosting AED 500 a year on the lean plan when the agency hosts (4hs),
Pro quoted apart. Email and WhatsApp marketing are not offered. Show each
service's margin (AED and %) and flag cost over half the price to the
Managing Director ([service costs](service-costs.md)).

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
Sheet total AED 439.89; price 2,200. Margin on the sheet: (2,200 -
439.89) / 2,200 = 80.0%. A month's actual cost of AED 520 gives
(2,200 - 520) / 2,200 = 76.4%. Say so; change nothing alone.

Guidance for the agency's pricing, not legal or tax advice.

## Choosing
- Price from the sheet: every package, every month. A request for a
  lower price: a smaller package at its own sheet x 5, never a lower
  multiplier. Does not fit: reading `proposal-discount.ts` as a floor
  to discount towards.
- Margin after the fact: read it at the monthly check on actual cost.
  Near alternative, a margin floor on the sheet: refused (4cl); a small
  package prices small.
- Campaigns are the one named exception (x 20, LEDGER 4gr), costed
  on its own sheet, never as a discount or a premium on the others.
