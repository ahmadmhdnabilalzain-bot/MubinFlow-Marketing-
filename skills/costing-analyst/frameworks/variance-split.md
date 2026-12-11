# Variance split

Use at month end, after the actuals are on one basis. A variance
that is only "over by 33%" cannot be acted on. Split it into parts
that add up to the total, so each part has one owner.

## One basis first
- Both sides in USD (providers bill in dollars), then the AED figure
  beside it at the sheet's rate. Never compare USD actuals with an
  AED sheet.
- Actual spend per line from the run log and the provider bills, for
  the same month and the same client.
- Shared lines at the sheet's share, not the full bill.
- Flag level: sheet total x 1.2 [judgment].

## The five parts
Take the sheet total (S) and the actual total (A).
1. **Volume**: what the sheet would have been for the posts that were
   really delivered. Restate the sheet for delivered counts, at the
   sheet's rates and ratios: V = restated sheet - sheet. Posts the
   client added without a change order land here.
2. **Yield**: seconds billed beyond what the restated sheet needed.
   Y = (billed seconds - restated billed seconds) x sheet rate. The
   restated billed seconds are delivered seconds x coverage /
   0.9. Yield says how many takes the account really needed.
3. **Rate**: price changes. For each tranche of billed seconds,
   T = seconds in the tranche x (price paid - sheet price).
4. **Usage**: every other line, actual minus restated sheet: Claude
   tokens, stills, voice, music, reads, research. Name the line.
5. **One-offs**: a credit, a refund, a fee, a failed batch. Kept out
   of the trend and listed with the date it should clear.

A - S = volume + yield + rate + usage + one-offs. If the parts do not
sum to the total to the cent, a line is on the wrong basis. Rounding
of up to one cent is shown as a line of its own.

## Reading each part
- Volume over a few percent: the Account Manager raises a change
  order for the extra posts; the new sheet prices them. Posts added by
  message with no order are the cause, not a miss of the estimate.
- Yield: ask the Generation Specialist for the month's accepted
  seconds over billed seconds. Under 90% on a hard subject (faces,
  teeth, food, hands) is a named change on that account only; the
  owner's 90% stays on every other sheet. Report it to the Operations
  Manager; never change the global figure.
- Rate: a provider price that moved more than 10% goes to the
  Operations Manager with the sheets it touches; refresh the card
  line with its date and source ([refresh](../playbooks/refresh-rate-card.md)).
  No paid call is made to learn a rate.
- Usage: Claude usage that is off by under 5% is noise. A larger
  gap means a playbook grew; re-count that run.
- One-offs: a credit the provider agreed is not cash. Chase it, note
  the invoice it should appear on, and read the trend without it.

## Flag and who owns it
Flag when actual before one-offs is more than 20% over the sheet.
Each flag names a line, a cause and an owner:
- volume: Account Manager (change order);
- yield: Generation Specialist (pass rate on the subject);
- rate: Operations Manager (card refresh);
- usage: the agent whose run grew;
- one-off: the Operations Manager (chase the credit).

## What the variance never does
- Tops up a client's invoice to cover a miss: a price changes only
  by a new sheet and the Managing Director's quote.
- Sets 70% or any other pass rate on every sheet: the owner's 90% is
  the plan (LEDGER 4de); a measured rate is account-specific.
- Blames Claude when Claude's usage part is small.
- Folds a one-off into the trend.

## New sheet, new prices
Issue the new sheet at: delivered posts, the owner's 90% on the
card's new rate; and, where a measured rate is accepted for this
account, a second figure at that rate. The Managing Director chooses
what to quote; the owner decides on a rate change in the package.

Guidance for the agency's pricing, not legal or tax advice.
