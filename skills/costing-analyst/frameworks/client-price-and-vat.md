# What the client is charged: tiers, month and VAT (K10)

The sheet is cost. The client sees amounts and pieces, never cost or
the multiplier (LEDGER 4bh).

## The client's amounts
- A week at a tier, times 30 over 7, floored to the fil, gives the
  month (`packages/signup/src/order.ts`).
- Lines, boosting and services add to a net total in whole fils.
- VAT is 5% of the net, taken once, rounded half up to the fil
  (`packages/signup/src/money.ts`). Net plus VAT equals gross.
- No floating point: money moves as whole fils.

## What the sheet does about VAT
Nothing. The sheet and the x 5 price exclude VAT; the proposal adds
it once, on the net. Never put VAT on a sheet line, on an apart line
at cost, or twice.

## A client's gross budget
VAT inside a stated budget is backed out before pricing: net =
gross / 1.05, floored to the fil; the price must land at or under
the net, rounded down to AED 10 for the ceiling
([reverse costing](reverse-costing-and-vat.md)).

## When the client asks for one figure
"Just give me one total including the ad budget", "all-in", "everything
included". Do not give one. Show three labelled lines:
1. Package price, net (sheet x 5, rounded up to AED 10).
2. VAT, its own line, on the package price only (5%, once).
3. Apart items at cost, listed and dated: permits, licences,
   printing, each as quoted on its date. Ad spend is no line; the
   client's planned ad budget may be stated as information only.
Show gross for the package only (line 1 + line 2). Never add apart
items into any total, gross or net: they move with the platform and
are not ours to quote. Why: a combined figure is read as a quote and
survives in the client's budget after the apart items change.
Reply, polite and short: "Here is the package: AED [net] plus VAT
AED [VAT], AED [gross] in all. Your ad spend is your own, paid by you
to the platform, and is not in our figure. The other items are paid at
cost to the authority or supplier and change with them; as of [date]
they are [list]. I keep them apart so the figure you plan with stays
true."

## The client's particulars on a quotation
Each quotation carries the client's legal name, registered address,
licence number, issuing authority and TRN (where VAT-registered), as
on the licence the client gave. Use none of it to judge the request.
A field not given reads "Not known:"; never invent a number.

## Rate and registration
The UAE standard rate is 5% [S13]. A client below the registration
threshold may not charge VAT; that is the client's tax position, so
state the price as "plus VAT where applicable" and leave the rest to
the client's adviser.

## Steps
1. Take the net: package price (cost x 5) plus lines at cost.
2. Compute VAT once at 500 basis points, half up.
3. Show net, VAT and gross; check net + VAT = gross to the fil.
4. Check the package price still equals sheet x 5; the tier prices
   and the multiplier are not read from each other by any check, so
   compare by hand.

Guidance for the agency's pricing, not legal or tax advice; check the primary
source and note the date read before acting.

## Choosing
- Package price net, VAT once, gross for the package: always. One
  all-in figure including ad spend or permits: refused, shown as
  three labelled lines.
- Client's gross budget: back out first ([reverse costing](
  reverse-costing-and-vat.md)). Near alternative, quoting gross only:
  hides the net the sheet is built on; not chosen.
