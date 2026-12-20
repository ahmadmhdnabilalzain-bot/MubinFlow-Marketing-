# Price rule: the owner's fixed prices, no discount (margin, K01 and K09)

> Parked (LEDGER 4qq, 4qs, 4qy): pricing is parked. Any price below is
> held data, never quoted to a client; the amount is set later by the
> owner, paid in full in advance with no deposit, and nobody sets or
> adjusts a price by hand.

Two different things share the word "margin". Keep them apart.

## 1. The price rule (this pack)
No price is ever cost times a number (owner, LEDGER 4ml; the old
multiples of cost, 4ch and 4gr, were cancelled). A selling price is one of
two things only:
- the owner's fixed price from the table below, or
- outside talent at their own price plus 20% (4hp, 4gc).

An item in neither is not priced: the answer is "no price: the owner
sets it", and nothing is guessed. There is no minimum package price
(4cl). The costing analyst sets no margin of its own and adds no floor to
a sheet. A small package prices small.

Ads management has no fixed price: it is quoted, with the daily comment and
DM replies included (ad spend apart, 4hn); scheduling is inside the content
packages (4ul).

The fixed table (owner, LEDGER 4hj, 4ho, 4hq, 4hs, 4hz), plain AED with
no VAT: social package 1 AED 5,000 for the period and package 2 AED 8,000 a
period (4hj); SEO (search engine optimisation) and GEO (generative engine
optimisation, being named and cited in AI answers) 1,500 a period;
logo
package (logo, three card drafts, company stamp) 1,500 once; website
2,000 once; an extra business-card name AED 10 (4hz). There is no
hosting line: we never host a client's site (4qt), so 4hs is
withdrawn. Email and WhatsApp marketing are not offered.

Cost is still worked out, never to set a price: it is shown with the
margin (AED and %) and a cost over half the price is flagged to the
Managing Director before the quote goes out ([two-part
costing](two-part-costing.md), [service costs](service-costs.md)). The
engine does the same: `marketingProposalPrice` prices only table items
and refuses the rest with `no-price`.

A new order (4qr) is priced by the owner: its price is open. The
engine takes the price from the caller and refuses a missing or zero
price; it still reports the cost and the margin.

## 2. No discount (owner, LEDGER 4bh, 4ml)
The engine refuses every discount, so no check can be used as a limit
to discount up to. No fee review, retention offer or "special price"
changes a price either. `packages/engine/src/marketing/proposal-discount.ts`
is a refusal [S14]; read it as one, never as a number to stay above.
A request for a lower price is answered with a smaller package at its
own fixed price ([ladder](price-ladder-and-cuts.md)).

Test: "the client wants 10% off for a year's commitment". The answer is
no. Offer the package the client can afford, at its own fixed price.

## Reading the margin afterwards
Margin = price minus cost, over price. The engine's
`agency-margin.ts` returns it by piece and client, adding to the
period's total to the fil; a cost of another client, a bad price or a
double sale is refused. Use it at the monthly check
([variance](../playbooks/monthly-variance-check.md)): sheet cost
against actual cost, then margin on actual cost. Report to the
Operations Manager and Managing Director; the owner decides what
follows (a price change, a package change).

## Worked
Social package 1 at AED 5,000; sheet total AED 439.89. Margin on the
sheet: (5,000 - 439.89) / 5,000 = 91.2%. A period's actual cost of AED
520 gives (5,000 - 520) / 5,000 = 89.6%. The flag line is AED 2,500:
over it, tell the Managing Director. Say so; change nothing alone.

Guidance for the agency's pricing, not legal or tax advice.

## Choosing
- Price from the table: every package, every period. A request for a
  lower price: a smaller package at its own fixed price, never a lower
  price. Does not fit: reading `proposal-discount.ts` as a floor to
  discount towards.
- Margin after the fact: read it at the monthly check on actual cost.
  Near alternative, a margin floor on the sheet: refused (4cl); a small
  package prices small.
- Campaigns are ads management, price quoted (4un), costed on their
  own sheet to show the margin, never as a discount or a premium on the
  others.
