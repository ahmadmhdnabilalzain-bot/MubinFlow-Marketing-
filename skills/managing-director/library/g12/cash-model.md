# 13-week cash model

Verified: 2026-12-14

Read when the agency must know whether it can pay people in the next
quarter, whether to hire, or whether a late client payment is a
problem. A profit and loss statement says if the agency earns; this
model says if it can pay. It is not legal advice or tax advice; the
agency's accountant confirms the tax and payroll lines.

## The rule

Forecast cash by week, not month, for 13 weeks. Every line is a cash
date, not an accounting date: an invoice is cash on the day the client
pays, not the day it is raised. Roll it forward every week: drop the
week gone, add a new week 13, and compare the week just closed with
the forecast.

## Starting layout

Opening cash (bank balances only, not credit). Then, per week:

1. Receipts. Each open invoice at its expected pay date: due date plus
   the client's real lateness (use the client's own history; if none,
   add 15 days to terms) [judgment]. Signed packages not yet invoiced
   go in at the invoice date plus terms. Pipeline never goes in as
   cash; at most a second, labelled scenario.
2. Payroll. Salaries for a month are due on the first day of the next
   Gregorian month through the Wage Protection System, and at least 85
   per cent of wages due must go on time [S6702]. Put the full payroll
   on that week, and add the gratuity accrual as a reserve, not a
   payment, until someone leaves.
3. Fixed costs: rent, software seats, licence fees, insurance
   instalments, loan repayments, each on its real debit date.
4. Media and pass-through: none today (the client pays the platform);
   otherwise platform charges paid before the client repays (see
   [banking](banking-and-credit.md)).
5. Tax: VAT payable on the filing and payment date, and corporate tax
   nine months after the period end [S6701]. See
   [UAE agency tax](uae-agency-tax.md).
6. Owner draws and capital items, last.

Close each week: opening plus receipts minus payments. Set a floor
(the cash buffer): start with one month of payroll plus rent, and
depart upward where two clients are over 40 per cent of receipts
[judgment]. The script `scripts/cash-13-week.mjs` takes a plan as
JSON and prints each week, the lowest week and the first floor
breach. It was run on the worked case in
[the cash example](g12-example-cash.md).

## When to depart

- A project business with milestone billing: model milestones, not
  months, and add a "work done, not invoiced" line so unbilled work is
  visible.
- Heavy media pass-through: show media in and out as separate lines so
  the agency's own cash is not hidden by client money.
- Under 3 months of cash: add a daily view for the next 2 weeks.

## Traps

- Putting the raised date, not the paid date, so cash looks healthy.
- Counting a client's prepayment for media as the agency's cash.
- Forgetting that VAT collected is owed: it is the tax authority's
  money passing through the account.
- One forecast that is never compared with actuals. Track the error
  per line; a receipts error above 15 per cent means the lateness
  assumption is wrong [judgment].

## What to do on a breach

In order: pull receipts forward (invoice now, chase the largest
overdue, never a discount); delay
discretionary spend; move a supplier date by agreement; draw on
credit (see [banking](banking-and-credit.md)); last, defer a planned cost.
Never delay wages: staged action by the labour ministry starts soon
after the due date [S6702].

## Quality gate

Every receipt has a named invoice and a pay date; payroll, VAT and
rent are on their real dates; the floor and the lowest week are stated;
last week's forecast is compared with its actuals; no pipeline in cash.

## Choosing

- Weekly 13-week model: fits any agency with payroll and uneven
  receipts, which is nearly all. Not for a one-person shop with no
  payroll, where a monthly sheet is enough. Why not a monthly model:
  a payroll week and a late payment fall inside one month and hide.
- Direct method (receipts and payments by date): fits short horizons
  and a breach hunt. Why not the indirect method (profit adjusted for
  changes): it starts from accruals and hides the date that matters.
- Annual budget: fits a plan, not liquidity. Why not rely on it for
  cash: it cannot see a breach in week 7.

Related: [pipeline and cash flow](../../frameworks/pipeline-and-cash-flow.md),
[agency economics](../../frameworks/agency-economics.md).
