# Agency financials: P&L, margin, realisation, forecast

Verified: 2026-12-10

Use for the monthly money view that the Managing Director and the
board act on. Definitions and floors come from the managing-director
pack's agency-economics file (delivery margin floor 45 per cent,
target 55; net margin target 15, red below 8; utilisation 70 to 75).
Operations does not set prices or floors: a price is the Costing
Analyst's cost sheet times five, and Operations measures against it,
says early when a client or the agency crosses one, and prepares the
decision. The Managing Director (the owner's seat) signs the numbers that leave
the agency.

## What a senior owns

1. One monthly page that ties three things: money (fees, cost, margin),
   hours (sold, logged, billed) and risk (concentration, cash,
   renewals). Numbers first, then the decision needed.
2. Margin per client, per service line and for the agency, with the
   method printed under every number.
3. Realisation: how much of the work done was paid for.
4. A three-month forecast that is rebuilt every month and scored
   against what happened.
5. The refusal to publish a margin that leaves out staff time,
   director time, or unbilled overrun.

## Sources of numbers, and who gets them

- Fees invoiced: accountant's books or invoice list; a person exports
  a CSV and the agent reads it.
- Logged hours: Toggl or Harvest; API read ([tools](../tools.md)) or CSV.
- Hours sold: signed `proposal` and `resource-confirmation`, read with
  `artifact_read`.
- Estimate to check against: the Costing Analyst's cost sheet for
  each package sold (see "Actual spend against the cost sheet").
- Model spend: the run log (see
  [cost control](../playbooks/cost-control.md)).
- Payroll, rent, bank: accountant or owner supplies a monthly figure;
  the agent never reads the bank.
- Unpaid invoices: accountant's ledger as a CSV from a person.

The agent has no connector to accounting software in this product.
Say so in the page ("fees from the accountant's export of <date>"),
and never fill a gap with an estimate that looks like a fact. The
accountant's books, not this page, are the record for tax and
statutory accounts. Common UAE small-agency ledgers are Zoho Books,
Xero and QuickBooks [judgment]; all three export a monthly profit and
loss and an aged receivables list as CSV, which is all the agent needs.

## Actual spend against the cost sheet

Monthly check, for every client on a package: actual spend on the
paid services the sheet lists (model tokens, Gemini, Higgsfield,
ElevenLabs, ScrapeCreators, RunPod and the rest) against the Costing
Analyst's estimate for that month.

1. Read the sheet the client was quoted from, with its rate-card date.
2. Sum actual spend per line from the run log and provider bills.
3. Flag the client when actual is more than 20% over the sheet
   [judgment]; name the line that moved and why (retries, a rate, a
   changed brief).
4. Send the flag to the Costing Analyst for a new sheet and to the
   Managing Director; a price changes only by a new sheet.

Operations never re-prices; it reports the gap with the method.

## Definitions the page prints

- **Fees**: invoiced fees excluding VAT and excluding media paid
  through to platforms; show pass-through on its own line.
- **Delivery cost**: loaded staff hours (salary, gratuity accrual,
  visa and insurance, divided by paid hours) at the hours logged to
  the client, plus freelancers, plus allocated tools and model spend.
- **Delivery margin** = (fees - delivery cost) / fees. Gross margin per
  client uses the same formula [S81].
- **Net margin** = (fees - delivery cost - allocated overhead) / fees
  [S81]. Overhead is allocated by share of fees, said so.
- **Realisation** = fees / (logged billable hours x standard rate)
  [S85]. It falls when work is done and not billed. Split it:
  - *price realisation* = fees / (hours sold x standard rate): the
    discount given at the sale;
  - *scope realisation* = hours sold / hours logged: the overrun.
  Their product is realisation.
- **Cost to serve**: delivery cost plus the share of account
  management, operations and tool admin that the client uses. Name the
  share rule (by hours or by fees).
- **Loaded rate** per role: annual loaded cost / paid hours, set once a
  year and when pay changes. Paid hours follow the UAE week and leave
  [S32]; do not use 2,080 hours from a foreign template.

## Method, step by step

1. **Close the month's inputs.** Fees, hours, model spend, freelancer
   invoices, tool bills, overhead. Done when each has a date and an
   owner, and each gap is listed.
2. **Compute per client.** Fees, delivery cost, delivery margin,
   realisation split in two, overrun ratio (hours logged / hours sold).
   Done when each client has one line and the method is printed.
3. **Rank clients by margin** [S81]. Work both ends: the bottom (price,
   scope, who delivers, or exit) and the top (what makes it work).
   Done when each client under the floor has a cause: scope creep
   first (see
   [scope and change orders](../playbooks/scope-and-change-orders.md)),
   then workflow waste, then price at renewal.
4. **Roll up to the agency.** Fees, delivery margin, overhead, net
   margin, revenue per head (humans only, AI agents counted apart),
   utilisation by role against the 80 per cent knee in
   [utilisation](utilisation-queues.md). Done when the agency lines
   equal the sum of the client lines plus overhead.
5. **Concentration and cash.** Share of fees from the largest client
   and the largest three; invoices older than the payment term; days
   to collect. Done when any client above one fifth of fees, or any
   invoice more than 30 days past term, is named with an owner [judgment].
   Late payment goes to the account manager and the Managing Director,
   never a threat of interest from operations (see [uae](../uae.md)).
6. **Forecast three months** (below). Done when last month's forecast
   is scored against actuals.
7. **Write the one page** and the decision needed. Done when a person
   who has not seen the data can say what to do.

## The forecast

Rebuild monthly; never edit last month's forecast, so the error shows.

- **Fees**: signed retainers by month, with each end date and notice
  term; one-off fees at their invoice dates; pipeline only at the
  agency's own win rate by stage from the pipeline log, never a hoped
  rate. Show three lines: signed, signed plus likely, and signed with
  the largest client lost [judgment].
- **Cost**: payroll as supplied; freelancers committed in the
  `freelancer-roster`; tool renewals in the next 90 days (see
  [tool governance](../playbooks/tool-governance.md)); model spend at
  its three-month trend; VAT and tax payments from the
  [calendar](corporate-admin-calendar.md).
- **Hours**: planned load by role against capacity, so a forecast
  margin and a forecast overload are read together.
- **Score**: forecast error = |actual - forecast| / actual, by line,
  each month. Two months above 15 per cent means the method is wrong
  and is fixed before the next forecast [judgment].

## The board page: six numbers

Fees; delivery margin against floor; net margin against target;
realisation (price and scope); utilisation by role; cash (aged
receivables over term). Each shows this month, last month, three-month
trend and a colour against the floor. Under it: the clients under the
floor with cause and owner, the forecast with its scored error, and one
decision with a recommendation. Never publish client figures outside
the agency.

## Worked example (Rimal Roastery content retainer, November)

Illustrative numbers invented for this example; the client is a fixture.

- Retainer AED 30,000 for 120 hours sold. Standard rate AED 250.
- Hours logged 148. Loaded rate AED 130. Tools AED 420, model spend
  AED 214, no freelancer.
- Delivery cost = 148 x 130 + 420 + 214 = AED 19,874.
- Delivery margin = (30,000 - 19,874) / 30,000 = 33.8 per cent.
  Had the work stayed at 120 hours: (30,000 - 16,234) / 30,000 =
  45.9 per cent, just above the 45 floor.
- Overrun ratio 148 / 120 = 1.23. Scope realisation 81.1 per cent;
  price realisation 100 per cent (120 x 250 = 30,000). Realisation
  30,000 / (148 x 250) = 81.1 per cent. The 28 extra hours cost AED
  3,640 and are 12.1 points of margin; at the standard rate that is AED
  7,000 of work not billed.
- Read it: the price is right and the scope leaked. The fix is a change
  order for work outside the 120 hours, not a price rise. The account
  manager and Managing Director decide; operations brings the hours by
  task from the log.

## Failure modes and how to catch them

- Margin shown without staff time or director time: reconcile logged
  hours to paid hours each month; below 85 per cent logged means the
  margin is flattered [judgment].
- Averaging hides a loser: always show the client list, not only the
  agency total.
- Realisation read as billing rate: say which of the two splits moved.
- A forecast that only goes up: score it.
- Fees in one currency and costs in another: model prices are in US
  dollars; convert at the month's rate and note it (see
  [cost control](../playbooks/cost-control.md)).

## Related

[Cost control](../playbooks/cost-control.md) holds model and tool
spend; [cost per piece](../playbooks/cost-per-piece-and-messages.md)
holds unit costs; [ops review](../playbooks/ops-review.md) carries this
page as its money section.
