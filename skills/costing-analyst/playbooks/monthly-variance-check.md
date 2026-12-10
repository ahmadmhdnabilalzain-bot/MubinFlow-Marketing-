# Playbook: monthly variance check

## Trigger
Month end, for every client on a package. The Operations Manager
owns the check ([financials](
../../operations-manager/frameworks/agency-financials.md)).

## Steps
1. Read the client's sheet and its rate-card date.
2. Sum actual spend per line from the run log and provider bills,
   in USD, convert at the sheet's rate. Done when each sheet line has
   an actual.
3. Compare actual with the sheet, line by line and in total.
4. Flag the client when total actual is more than 20% over the sheet
   [judgment]; name the line that moved and why (retries, a rate, a
   changed brief, extra posts).
5. Update the counts if a playbook changed size, and read any
   rate that moved ([refresh](refresh-rate-card.md)).
6. If the cause is lasting, issue a new sheet. A price changes only by
   a new sheet and the Managing Director's quote.

## Decision points
- Over 20% from a changed brief: the Account Manager raises a change
  order; the new sheet prices the change.
- Over 20% from generation: ask the Generation Specialist for the
  month's first-time pass rate; if it is under 90%, report it to the
  Operations Manager; the owner's plan stays 90% (4de).
- Under by more than 20% for three months: re-count the runs; the next
  sheet for that client may be smaller.

## Quality gate
Each flag names a line, a cause and an owner.

## Output
A variance note to the Operations Manager and Managing Director.

## Failure modes
Comparing USD actuals with an AED sheet; a month with a one-off
(a failed batch refunded) read as a trend.

## Effort
Twenty minutes a client.
