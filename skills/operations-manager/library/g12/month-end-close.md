# Month-end close and reporting

Verified: 2026-12-14

Trigger: the last working day of each month. The close makes the
numbers right so decisions rest on them. Tax lines follow the agency's
adviser; this is not tax or legal advice.

## Rule

Close within 5 working days. Same steps each month, same order, one
owner per step, a checklist that is signed. Never post to a closed
month; correct in the next, with a note.

## Steps

1. Cut-off: stop at midnight on the last day; every invoice and bill
   dated in the month is in the month.
2. Revenue: all delivered work invoiced; work done but not invoiced
   accrued; deferred revenue for prepaid packages.
3. Costs: supplier bills in; accrue received but not billed; check
   freelancers and media against purchase orders
   ([procure to pay](procure-to-pay.md)).
4. Payroll: posted, with leave and gratuity accruals.
5. Bank: reconcile every account; list differences with age.
6. Receivables and payables: ageing (the managing director's script
   `agency-sums.mjs` has an ageing sum); chase and flag; provision
   for doubtful debts after 90 days overdue [judgment].
7. Media and pass-through: client money held, spent, left; the
   balance must tie to the client statement.
8. VAT: we charge none now; once registered: collected, paid, net, return
   due date (see UAE tax file).
9. Review: variance of each line against budget and last month; any
   line off by more than 10% and AED 5,000 gets a one-line reason
   [judgment].
10. Reports: profit and loss, balance sheet, cash and the 13-week
    forecast, margin by client, utilisation; send to the managing
    director with a one-page note.

## Quality gate

Bank reconciled to zero unexplained; payables and receivables ledgers
equal the balance sheet; media float ties to statements; the sign-off
checklist is complete; the note states the three things that changed.

Trap: closing on the bank balance alone; a reconciled bank with
unposted bills still overstates profit.

## Choosing

- Fast close (3 days) by automating bank feeds: fits stable books.
  Not while the chart of accounts changes. Why not skip reviews to go
  faster: errors compound.
- Cash basis for a tiny agency: acceptable for a sole trader's view;
  why not for a firm with prepayments or VAT: distorts margins.
- Books in ERPNext (GPL-3.0) or a spreadsheet: the first fits
  a team; paid Zoho or Xero need the owner. See
  [agency financials](../../frameworks/agency-financials.md).
