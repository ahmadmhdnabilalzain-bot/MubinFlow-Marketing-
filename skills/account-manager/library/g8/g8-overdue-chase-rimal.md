# Example: an overdue invoice (Rimal Roastery)

Invented client, invented figures. Rimal Roastery has two open invoices.
Uses [chase payment](chase-payment.md) and
[invoicing queries](invoicing-queries.md); the aging was run on
2026-12-13 with `scripts/invoice-aging.mjs`.

## The input

```
INV-114,23100,2026-10-01,2026-10-31
INV-090,5000,2026-01-01,2026-01-31
```

## The output (what was run)

```
INV-114 AED 23100 43 days late: formal letter
INV-090 AED 5000 316 days late: counsel letter (ask the tax adviser about bad
debt relief)
```

## What the account manager does

INV-114 has gone past day 30, but the client's finance lead replied on
day 8 that a purchase order number was missing from the invoice. That is
a process fault, ours: issue a credit note and a new invoice with the
number, agree a payment date, and log the cause. The formal letter step
is not sent: the dispute is ours, the date is agreed.

INV-090 is older than 180 days from issue. It is small, the work was
accepted, and the client has stopped replying. The managing director
agent receives the case; the tax adviser is asked about bad debt relief;
counsel is asked about a demand letter. The account manager keeps
contact warm with a statement of account, and pauses new scope under the
contract's suspension clause.

## What the example shows

Aging says which step is due; the cause says whether the step is right.

Not legal advice or tax advice.

## Choosing

- Cause is ours (missing purchase order number): credit note and new
  invoice, agreed date. Not the formal letter: it would be wrong and
  would sour the account.
- Cause unknown, client silent after 30 days: the call first, then the
  formal letter. Not a third email.
- Old, small, accepted work and a silent client: the managing-director
  agent settles; the tax adviser is asked about bad debt relief
  eligibility and counsel about a demand letter. Cost of action is
  weighed against the sum.
- Client in cash trouble but engaged: a part-payment plan in writing.

## Traps

- Running the script and sending its step without asking why.
- Pausing scope without checking the suspension clause.
- Chasing the wrong person: the contact who approves is not always the
  one who pays; ask for the finance contact at onboarding.
- Mixing the dispute and the debt: pay the undisputed part and
  resolve the rest.
