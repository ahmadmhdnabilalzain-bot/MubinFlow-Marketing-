# Playbook: monthly variance check

## Trigger
Month end, for every client on a package. The Operations Manager
owns the check ([financials](
../../operations-manager/frameworks/agency-financials.md)).

## Steps
1. Read the client's sheet and its rate-card date. Done when the
   mix, the classes and the rates are on the page.
2. Put both sides on one basis: sum actual spend per line from the
   run log and provider bills, in USD, shared lines at their share,
   AED beside it at the sheet's rate. Done when each sheet line has an
   actual.
3. Restate the sheet for what was delivered, then split the variance
   into volume, yield, rate, usage and one-offs
   ([split](../frameworks/variance-split.md)). Done when the parts sum
   to the total, with any cent of rounding shown.
4. Flag the client when actual before one-offs is more than 20% over
   the sheet [judgment]. Each flag names a line, a cause and an
   owner. Done when none is "generation" without a part and a person.
5. Chase every one-off (a credit is not cash) and keep it out of the
   trend. Done when its invoice and date are noted.
6. Update the counts if a playbook changed size, and read any rate
   that moved ([refresh](refresh-rate-card.md)); a rate over 10% goes
   to the Operations Manager first.
7. If the cause is lasting, issue a new sheet. A price changes only by
   a new sheet and the Managing Director's quote.

## If the month is not complete
Asked part-way through a month, or for a month the brief leaves open,
do not treat it as finished and do not project the next month.
1. State the cut-off date and the share of days elapsed.
2. Phase the sheet: planned spend to the cut-off from the mix
   delivered so far, not straight-line, because launches and shoots
   are uneven. Shared lines billed per month stay whole.
3. Project actual to month end = actual to date + remaining planned
   runs at the measured yield.
4. Give a low-high range from the two assumptions that matter most
   (yield and one-offs) and say so.
5. Compare with the whole-month sheet and with the phased sheet; flag
   against the whole-month sheet at 20% [judgment].
Where the brief does not say whether the month is complete, state both
readings in one line and answer the one the dates support. A worked
case: [a part month](../examples/variance-part-month.md).

## Decision points
- Volume from posts added with no change order: the Account Manager
  raises one; the new sheet prices the change.
- Yield under 90%: ask the Generation Specialist for accepted
  seconds over billed. A hard subject (faces, teeth, food, hands)
  may carry a measured rate on that account, named; the owner's 90%
  (LEDGER 4de) stays on every other sheet.
- A request to add a flat sum to an invoice, or to set one pass rate
  for all sheets: decline; a price moves by a new sheet only, and a
  rate is measured by account.
- Under by more than 20% for three months: re-count the runs; the
  next sheet for that client may be smaller.

## Quality gate
Parts sum to the total; each flag names a line, a cause and an owner;
no one-off sits in the trend; USD is compared with USD.

## Output
A variance note to the Operations Manager and Managing Director, with
the new sheet's prices on the options considered. A worked case:
[the old-sheet note](../examples/variance-split-no-coverage.md).

## Failure modes
Comparing USD actuals with an AED sheet; a one-off read as a trend;
blaming Claude when its part is small; a top-up to cover a miss.

## Effort
Twenty minutes a client.

## Choosing
- Run every month for every client. A split only above the flag; a
  quote re-issue only when the package or a rate changes.
- Near alternative, a quarterly check: three months of drift before
  anyone sees it; not chosen.
