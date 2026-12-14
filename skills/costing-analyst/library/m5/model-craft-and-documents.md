# Spreadsheet models, scripted models and documents

Verified: 2026-12-14

The cost sheet is a model. A model that cannot be checked is a
guess in a table.

## Spreadsheet craft

1. Three zones, three tabs: inputs (rate card, peg, multiple, run
   counts), calculations, outputs (sheet, price page).
2. Every number typed once, in inputs; named ranges for the peg, the
   multiple, the rounding step. No constant inside a formula.
3. One formula pattern down a column; a changed row is a flag.
4. Check cells at the foot: total equals the sum of lines; AED
   equals USD x peg; price equals ceiling(AED x 5 / 10) x 10; each
   shows OK or a named failure.
5. Protect formula cells; leave inputs unlocked.
6. Test cases: re-compute the pack's worked sheets
   ([daily](../../examples/package-daily.md),
   [twice a week](../../examples/package-twice-a-week.md)) and
   match to the fils before use.
7. Review: a second role traces three random cells back to inputs
   and signs with the date.
8. Version: file name carries the card date; old versions kept.

## Scripted model

`rebuildSheet(lines, peg, multiple)` in `scripts/cost-simulate.mjs`
rebuilds a sheet from lines (name, quantity, unit USD): sums in USD
to the cent, converts once, multiplies, rounds up to AED 10.
USD 119.78 returns AED 439.89 and a price of AED 2,200. A negative
quantity is refused. Use it to check a spreadsheet, not replace it:
run both; a difference is a bug in one.

Run the tests: `node --test skills/costing-analyst/scripts/*.test.mjs`.

## Documents

- Cost sheet: internal. Lines, rates with dates and sources, totals
  in USD and AED, assumptions, `[unverified]` list
  ([template](../../templates/review-cost-sheet.md)).
- Client price page: external. The client's lines in the client's
  language, the price excluding VAT, validity and lapse date, what
  is not included. No cost, no multiple, no rate
  ([Arabic line](../../frameworks/arabic-client-line.md)).
- Cost model: the signed document the proposal takes its price from
  ([template](../../templates/cost-model.md)).
- One page each; a reader finds the price in 10 seconds.

## Traps

- Hidden rows with old rates. Merged cells that break formulas.
- A price page that shows the sheet's cost lines.
- A spreadsheet and a script that disagree and nobody notices.

## Choosing

- Spreadsheet: fits a human review and a client's accountant.
  Script: fits repeated sheets and tests. Do both for a sheet over
  AED 20,000 [judgment].
- A spreadsheet alone does not fit a repeated sheet with no tests.
- Near alternative: a paid cost-estimating package. Needs the owner;
  not chosen for packages this size.
