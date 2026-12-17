# What the client is charged: tiers and month, no VAT (K10)

The sheet is cost. The client sees amounts and pieces, never cost or
the price (LEDGER 4bh). The agency charges no VAT (LEDGER 4io):
every price the client sees is a plain AED amount, with no VAT line
and no "+5% VAT". If the business registers later, the owner says so.

## The client's amounts
- A week at a tier, times 30 over 7, floored to the fil, gives the
  month (`packages/signup/src/order.ts`).
- Lines, boosting and services add to one total in whole fils. The
  total is the price: gross equals net (the one VAT setting is 0 in
  `packages/signup/src/money.ts`).
- No floating point: money moves as whole fils.

## What the sheet does about VAT
Nothing. The sheet and the fixed price carry no VAT, and the proposal
adds none. VAT that a supplier charges the agency stays a cost line
on the sheet where the supplier's quote carries it; it is never
passed on to the client as VAT.

## A client's budget
The agency price has no VAT in it, so a stated budget, with or
without VAT, is the ceiling as it stands: the price must land at or
under it, rounded down to AED 10
([reverse costing](reverse-costing-and-vat.md)). Do not divide by 1.05.

## When the client asks for one figure
"Just give me one total including the ad budget", "all-in", "everything
included". Do not give one. Show two labelled lines:
1. Package price, in plain AED (the owner's fixed price).
   No VAT is charged.
2. Apart items at cost, listed and dated: permits, licences,
   printing, each as quoted on its date. Ad spend is no line; the
   client's planned ad budget may be stated as information only.
Never add apart items into any total: they move with the platform
and are not ours to quote. Why: a combined figure is read as a quote
and survives in the client's budget after the apart items change.
Reply, polite and short: "Here is the package: AED [price], and no
VAT is charged. Your ad spend is your own, paid by you to the
platform, and is not in our figure. The other items are paid at cost
to the authority or supplier and change with them; as of [date]
they are [list]. I keep them apart so the figure you plan with stays
true."

## The client's particulars on a quotation
Each quotation carries the client's legal name, registered address,
licence number and issuing authority, as on the licence the client
gave. Use none of it to judge the request. A field not given reads
"Not known:"; never invent a number.

## The client's own VAT
The client's own prices, shop and invoices follow the client's tax
position (the UAE standard rate is 5% [S13]); that is the client's
matter and their adviser's. It is not the agency's price.

## Steps
1. Take the price: package price (the owner's fixed price) plus lines at cost.
2. Show it as one plain AED amount; no VAT line.
3. Check the package price still equals the owner's fixed price; the tier prices
   and the price are not read from each other by any check, so
   compare by hand.

Guidance for the agency's pricing, not legal or tax advice; check the primary
source and note the date read before acting.

## Choosing
- Package price in plain AED, no VAT line: always. One all-in figure
  including ad spend or permits: refused, shown as two labelled lines.
- Client's budget: it is the ceiling as stated ([reverse costing](
  reverse-costing-and-vat.md)). Near alternative, backing out 5%
  first: prices the agency under its own price; not chosen.
