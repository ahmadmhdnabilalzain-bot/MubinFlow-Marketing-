# Currency and rounding

Use on every sheet. Providers bill in US dollars; the client pays in
dirhams excluding VAT.

## The rate
- The dirham is held at AED 3.6725 per US dollar; the other packs
  cite the Central Bank of the UAE's exchange-rate page for it, which
  could not be opened in this session (blocked), so the rate is
  `[unverified]` here, read 2026-12-10. Re-read when the page opens
  and state the date on the sheet.
- State on the sheet: "USD 1 = AED 3.6725, source and date".

## Steps
1. Sum lines in USD to the cent; do not round lines individually.
2. Convert the total: USD x 3.6725, to the fils.
3. Multiply by five, then round up to the next AED 10:
   price = ceiling(total AED x 5 / 10) x 10.
4. VAT is added by the Managing Director's proposal, never in the
   cost sheet; the sheet is excluding VAT.

## Worked
USD 119.15 x 3.6725 = AED 437.56. x 5 = 2,187.80. Rounded up:
AED 2,190.

## Failure modes
- Rounding each line up: inflates the price by the line count.
- Rounding down: the rule is up.
- Converting after multiplying by five: same value, but the sheet must
  show the AED total, since the monthly check compares AED.
- A provider that bills in AED (none listed): use its figure and note
  that no conversion applies.

## When the rate cannot be read
Use 3.6725, tag `[unverified]`, and tell the Managing Director. A
peg moving would be a major event; escalate rather than guess.
