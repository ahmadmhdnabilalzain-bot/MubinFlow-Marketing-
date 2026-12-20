# Currency and rounding

Use on every sheet. Providers bill in US dollars; the client pays in
dirhams, with no VAT charged.

## The rate
- USD 1 = AED 3.6725, Central Bank of the UAE exchange-rate page,
  last updated 10 December 2026, read 2026-12-10 [S7]. The page lists
  the rate for VAT-related obligations [S7].
- Re-read the page on every refresh and state its date on the sheet.
- State on the sheet: "USD 1 = AED 3.6725, source and date".

## Steps
1. Sum lines in USD to the cent; do not round lines individually.
2. Convert the total: USD x 3.6725, to the fils.
3. Set the owner's fixed price beside it and show the margin: no
   multiplying, no rounding of a price from the cost (4ml).
4. No VAT is charged (LEDGER 4io): the proposal adds none and the
   cost sheet never carries it.

## Over several months
Round once a period, on that period's sheet. The package figure is
the sum of the period prices; a single sheet rounded once over the
summed cost can differ by up to AED 10 a period and is shown only as a
note ([multi-month](../playbooks/cost-a-multi-month-package.md)).

## Worked
USD 119.78 x 3.6725 = AED 439.89, the cost. The price is the owner's
fixed AED 5,000 for social package 1; the margin is AED 4,560.11.

## Failure modes
- Rounding each line up: inflates the price by the line count.
- Rounding down: the rule is up.
- Converting after multiplying by five: same value, but the sheet must
  show the AED total, since the monthly check compares AED.
- A provider that bills in AED (none listed): use its figure and note
  that no conversion applies.

## When the rate cannot be read
Use the last read figure, tag `[unverified]`, and tell the Managing
Director. A peg moving would be a major event; escalate.

## Choosing
- Rate: the Central Bank page, stated with its date. When the page is
  unreadable (the request was refused on 2026-12-14, so the 10 December
  reading holds) use the last reading, tagged `[unverified]`.
- Round: up, once, on the total; never per line. Near alternative,
  rounding a cost to AED 5 or 1: costs are shown to the fil (4ml).
- Monthly check against quote: compare in AED; the sheet shows both
  USD and AED so neither is re-derived.
