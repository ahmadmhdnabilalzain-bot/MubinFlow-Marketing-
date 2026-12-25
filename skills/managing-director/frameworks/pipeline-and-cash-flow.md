# Pipeline and cash flow

Verified: 2026-12-06

Use when forecasting revenue, setting invoicing terms, chasing payment
or deciding whether the agency can afford a new cost. Do not use it for
client media budgets; see [media money](media-money-and-transparency.md).

## Pipeline forecast

1. List every open opportunity with stage, fee, start date, owner.
2. Weight by stage: enquiry 5%, qualified 15%, proposal sent 35%,
   verbal yes 70%, signed 100%. Replace the weights with your own
   after 20 closed proposals. [judgment]
3. Forecast three months: committed (signed packages), likely (weighted
   pipeline), possible (the rest at half weight).
4. Done when the forecast is split by month and compared with fixed
   costs plus target profit.

Reference points: in a 2025 survey of digital agencies, lead-to-client
conversion between 25% and 49% was the most common answer; about 55%
closed deals in one to six weeks; only 14% called their pipeline
healthy [S7]. These are lead conversion figures, not competitive pitch
win rates; no agency benchmark for pitch win rate passed the source
check, so track your own. [unverified]

Coverage rule for this agency: committed plus weighted pipeline should
cover at least 110% of next quarter's revenue target, and the unweighted
pipeline at least 3 times the gap. [judgment]

### Cycle-length filter

Before weighting, drop every deal whose earliest close date falls after
the forecast date; only then apply the stage weights. Show both numbers
(all deals weighted, filtered deals weighted) and reset the target from
the filtered total. Why: a deal that cannot close contributes nothing in
the period.

Worked (fictional): forecast to 30 June, cycle 60 days. A solar
installer's AED 240,000 proposal at 35% cannot close before 20 August:
dropped. A caterer's AED 90,000 verbal yes at 70% can close in May:
kept. Unfiltered: 84,000 + 63,000 = AED 147,000. Filtered: AED 63,000.
The coverage target is reset from AED 63,000. [judgment]

### A lost source, sized in gross profit

Size a source loss in gross profit over its full annual flow, not the
open deals: a source that brings eight clients a year at AED 120,000 and
55% gross margin carries AED 528,000 of gross profit a year, though
only two deals (AED 132,000 of gross profit) are open today. Compare the
figure with agency profit and with the concentration cap ([agency
economics](agency-economics.md)); a source above the cap's share is a
structural dependence. [judgment]

When terms or data change a forecast, restate it as ranges, name the
decision that survives at both ends, and do not sign a point estimate.

Cycle length in the UAE: expect 30 to 60 days for private clients,
longer for government-linked buyers whose registration and tender
steps add weeks (see [UAE angle](../uae.md)).

## Cash flow

- Forecast cash weekly for 6 weeks, and review receivables against
  payables weekly; chase anything past 60 days and treat 45 as the
  trigger for a first written chase [S5]. [judgment]
- Clients pay the full price before work (4qs), so there is no 50% start
  and no balance. The ageing steps below serve failed payments only.
- Reserve: three months of fixed costs in cash. Below two, stop
  discretionary spending. [judgment]
- UAE context: in a 2026 credit-insurer survey, about three in five
  businesses offered terms up to one month and about one in three
  offered one to two months; around two in five invoices were settled
  late [S14]. Plan for late payment on some client invoices.
- Bounced cheques: since 2 January 2022 a cheque without funds is no
  longer a crime on that ground alone and a bounced cheque can be
  enforced as an executive instrument [S13]. Take bank transfer first;
  if a client pays by cheque, bank it the day it is dated.

## Chase ladder

Use the dated ladder in [collections and disputes](
collections-and-disputes.md): written only, no calls; its day 30 pause
and day 45 legal-route choice apply.

## Read the invoice dates before the cash plan

Our own orders are paid before work (4qs): terms in days, as below, apply
only to a payment that failed or a debt from before that rule.

Before any cash plan or bank-limit view, read the invoices. A plan built
on "the client is slow" without dates mixes money due now with money
not due.

1. List every invoice for the client: number, date, terms in days,
   amount. Done when each row has a due date (date + terms).
2. Apply by reading `scripts/agency-sums.mjs ageing --today YYYY-MM-DD
   id:date:days:aed ...`. An invoice due today is not overdue. Done
   when each row says overdue (with days) or not yet due.
3. Split overdue before not yet due. Overdue is collected now, by the
   chase ladder above, starting at the step its days reach. Not yet due
   is forecast on its date. Done when the two totals are written.
4. Run three cases for the next two month-ends: the client pays on
   time, a month late, two months late. Put cash after each month-end
   against any bank limit or facility. Done when the lowest cash and
   the share of the limit used are written for each case.
5. Offer no terms in return for paying what is already due: the next
   order is paid in full in advance (4qs; see net 90 below).
6. Media is paid direct to the platform by the client; it is not in the
   agency's cash and never drawn on the facility.

Worked (invented): an Ajman trading client, AED 42,000 for the period, net 30.
On 13 December 2026: A101 (30 September) 44 days overdue, A102
(31 October) 13 days overdue, A103 (13 November) due today. Overdue
AED 84,000; not yet overdue AED 42,000. Chase now: day 30 notice for
A101, day 7 note for A102. The agency's other inflows are AED 110,000
a month, outgoings AED 150,000, cash AED 60,000, facility limit
AED 80,000. We give no credit terms: read these dated invoices as
failed payments; the 30 days only drive the arithmetic.
- On time: 31 December cash 60 + 110 + 126 - 150 = AED 146,000;
  31 January, with December's AED 42,000 invoice, AED 148,000. Limit
  unused.
- A month late: 31 December AED 20,000; 31 January AED 106,000.
- Two months late: 31 December AED 20,000; 31 January AED -20,000, so
  AED 20,000 (25%) of the limit is used.
Reply to the client: pay A101 and A102 this week; the next order is
paid in full in advance (4qs). The facility holds in every case, so no
planned spend is delayed on this client alone.

## Fee receivable at net 90

Fees invoiced monthly and paid d days after the invoice leave unpaid, at any
time, the fee of d / 30 months. Formula: **receivable = annual fee / 12 x d
/ 30**; add the days the agency takes to invoice to d. Method: compare it
with cash in the bank and with a third of a year's fee. It shows why such
terms are declined. Worked: AED 1,260,000 a year is 105,000 a month; net 90
leaves 3 x 105,000, AED 315,000 unpaid; net 60, AED 210,000; net 30, AED
105,000. Financing 315,000 at 8% costs AED 25,200 a year. Offer payment in
advance only (4qs); a fee paid in advance leaves nothing unpaid.

## Pass-through and float

Never fund media from agency cash. A client who pays late on media is
paying the platform late; the platform pauses ads, the client blames the
agency. See [media money](media-money-and-transparency.md).

## Worked mini-example

Fictional: three packages are signed, fees a, b and c (no price is set
yet, 5ca); the pipeline has a proposal d at 35% and a verbal yes e at
70%. Next month: committed a + b + c; likely 0.35d plus 0.7e. Divide
the total by fixed cost plus target profit: at 100% or more the month
is covered.

## Failure modes

- Counting verbal yeses as signed: fix the weight by stage.
- One late payer sinking cash: take every fee in advance (4qs), so no fee
  is left unpaid; a failed payment stops the next work.
- Forecasting revenue without invoice dates: cash arrives when invoices
  are paid, not when work is done.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
