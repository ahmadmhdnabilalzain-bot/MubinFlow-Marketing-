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

Guidance for the agency's pricing, not legal or tax advice; confirm
with the Federal Tax Authority or counsel before acting.
