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
5. Replace each `[judgment]` figure with the logged mean when ten runs
   exist.
6. If the cause is lasting, issue a new sheet. A price changes only by
   a new sheet and the Managing Director's quote.

## Decision points
- Over 20% from a changed brief: the Account Manager raises a change
  order; the new sheet prices the change.
- Over 20% from retries: a retries finding to the Generation
  Specialist; the attempts figure may be too low.
- Under by more than 20% for three months: lower the attempts or
  budgets; the next sheet for that client is then smaller.

## Quality gate
Each flag names a line, a cause and an owner.

## Output
A variance note to the Operations Manager and Managing Director.

## Failure modes
Comparing USD actuals with an AED sheet; a month with a one-off
(a failed batch refunded) read as a trend.

## Effort
Twenty minutes a client.
