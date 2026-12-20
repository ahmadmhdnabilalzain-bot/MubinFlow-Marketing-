# Currency and rounding

Use on every sheet. Providers bill in US dollars, and the sheet stays
in US dollars: no dirham figure, no price and no margin is worked out
here (pricing is parked, LEDGER 4qq, 4qy). The owner converts when the
amounts are set.

## The peg
- The dirham is pegged at 3.6725 to the US dollar; the Central Bank of
  the UAE exchange-rate page lists it, last updated 10 December 2026,
  read 2026-12-10 [S7]. The page lists the rate for VAT-related
  obligations [S7].
- Re-read the page on every refresh and state its date wherever the
  peg is used.

## Steps
1. Sum lines in USD to the cent; do not round lines individually.
2. State the total in USD, dated, with the lines beside it.
3. No VAT is charged (LEDGER 4io): the cost sheet never carries a VAT
   line for the client. A supplier page showing USD 40 plus 5% VAT is
   read at USD 42 as a cost.

## Over several months
Round once a period, on that period's sheet. The package figure is
the sum of the period sheets; a single sheet rounded once over the
summed cost can differ by a few cents a period and is shown only as a
note ([multi-month](../playbooks/cost-a-multi-month-package.md)).

## Failure modes
- Rounding each line up: inflates the total by the line count.
- A provider that bills in dirhams (none listed): use its figure and
  note that no conversion applies.

## When the peg cannot be read
Use the last read figure, tag `[unverified]`, and tell the Managing
Director. A peg moving would be a major event; escalate.

## Choosing
- Rate: the Central Bank page, stated with its date. When the page is
  unreadable use the last reading, tagged `[unverified]`.
- Round: once, on the total; never per line. Costs are shown to the
  cent (4ml).
- Monthly check: compare USD with USD; the sheet is the one record.
