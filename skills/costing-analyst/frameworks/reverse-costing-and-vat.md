# Reverse costing and VAT back-out

Use when the client gives a budget, not a package: "AED 4,800 all
in, VAT included, and no extras". The price is still cost x 5; the
budget fixes how much cost the package may carry. You find the
package that fits; you never bend the multiplier.

## Back the VAT out
VAT is 5% of the net [S13]; the proposal adds it once on the net,
rounded half up to the fil (`packages/signup/src/money.ts`).
1. Read the figure as the client wrote it. Arabic-Indic digits are
   read as in [the Arabic line](arabic-client-line.md).
2. Is it gross (VAT included) or net? A client budget "including
   VAT" or "all in" is gross. Words that say nothing are asked about
   by the Account Manager; until then price both and say so.
3. Net = gross / 1.05, floored to the fil. Check: net + 5% of net,
   half up, is gross or one fil under. Not every gross has an exact
   net: 5,500.00 gives net 5,238.09 and VAT 261.90 (5,499.99);
   5,238.10 would make 5,500.01.
4. Ceiling price = the largest multiple of AED 10 not above the net.
   The price is rounded up to AED 10, so a sheet must land on or
   under that multiple, never above the net.
5. Ceiling cost (AED) = ceiling price / 5. Ceiling cost (USD) =
   that / 3.6725. Rounding to the dirham 10 first is what makes the
   ceiling real: the unrounded net / 5 / 3.6725 is always a little
   higher and fits nothing.

Worked: AED 4,800 including VAT.
- Net 4,800 / 1.05 = 4,571.43; VAT 228.57; sum 4,800.00.
- Ceiling price 4,570. Ceiling cost AED 914.00 = USD 248.87.
  (The unrounded figure, 4,571.43 / 5 / 3.6725, is USD 248.95.)
Method: net, round the price down to AED 10, divide by 5, then by
the rate.

Worked: AED 5,500 including VAT. Net 5,238.09; ceiling price 5,230;
ceiling cost AED 1,046.00 = USD 284.82.

Worked: AED 6,000 before VAT ("غير شاملة"). The figure is the net:
no division by 1.05. Ceiling price 6,000; ceiling cost AED 1,200.00
= USD 326.75. Dividing by 1.05 anyway would give up AED 290.

## Fit the package to the ceiling
1. Cost the brief as written first: the full sheet, price, then VAT
   and gross. Say plainly whether it fits.
2. If over, change the package in this order, each step stated:
   a. Shorter films (a 25-second film cut to 20 seconds loses a
      shot: 5 seconds x its class ratio / 0.9 x 0.6518).
   b. Fewer films, swapped for pictures or carousels; a film costs
      five times a picture at one take a shot and eight to twelve
      times with planned coverage.
   c. Fewer languages on voice only if the client agrees; this is a
      package change, not a discount.
   d. Fewer posts.
3. A single swap often is not enough: show the price after each swap
   until two options fit, with price, VAT and gross to the fil.
4. Recommend one with a reason the client can follow (keeps all the
   films; keeps all the posts).
5. Never fit by: a discount, a lower multiplier, a pass rate under
   90%, a cheaper model tier, fewer Claude steps, a skipped read
   or check, or leaving a line off the sheet.

Worked fit: see [the bakehouse example](
../examples/fit-to-budget-bakehouse.md).

## Apart lines and a budget "all in"
- A licence, permit or fee the client names is listed apart at cost
  and is outside the agency price; ad spend is the client's own. The client is
  told now whether the budget covers it: if the client says "all in"
  and the licence is not in the quote, ask the client to confirm
  whether the budget is the agency price only or the whole bill.
- Never put the licence in a service line to make the package "look
  all-in". The price on the page and the cost the agency carries are
  separate documents.
- A song the client wants: the rights holder's quote for the number
  of films, from the Account Manager; no estimate; tagged
  `[unverified]` until it arrives.

## Quote validity
Every price the sheet carries has the date it was read and, for a
supplier's quote, the date it lapses. A client price lapses with the
rate card: re-read at 30 days.

## Failure modes
- Treating a gross budget as net and finding the proposal 5% over.
- Dividing the net by five and the rate without rounding the price
  down to AED 10 first.
- Fitting by trimming the multiplier or the pass rate.
- Showing the client the cost ceiling; the client sees counts and
  price, not the arithmetic.

Guidance for the agency's pricing, not legal or tax advice.

## Choosing
- Gross figure: back out VAT first, then the ceiling. Net figure:
  straight to the ceiling. Unclear: ask.
- Near alternative, scaling the whole package by the ratio of
  budget to price: breaks the price rule; reduce counts instead.
