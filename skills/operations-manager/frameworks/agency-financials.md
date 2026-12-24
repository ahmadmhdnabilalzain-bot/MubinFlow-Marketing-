# Agency financials: P&L, margin, realisation, forecast

Verified: 2026-12-10

Use for the monthly money view that the Managing Director and the
board act on. Definitions and test lines come from the managing-director
pack's agency-economics file (delivery margin test line 45 per cent,
measured only; never sets or changes a price (4ch); target 55; net
margin target 15, red below 8; utilisation 70 to 75).
Operations does not set prices or test lines: a price is the
owner's fixed price (hours are a delivery plan and a burn
measure only; they never set or discount a price), and Operations
measures against it, says early when a client or the agency crosses
one, and prepares the decision. The Managing Director (the owner's
seat) signs the numbers that leave the agency.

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
  `artifact_read`. A delivery plan and a burn measure; price is the
  owner's fixed price (4ml).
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
paid services the sheet lists (model tokens, Gemini, fal,
ElevenLabs, ScrapeCreators, RunPod and the rest) against the Costing
Analyst's estimate for that month.

1. Read the sheet the package was costed on, with its rate-card date.
2. Sum actual spend per line from the run log and provider bills.
3. Flag the client when actual is more than 20% over the sheet
   [judgment]; name the line that moved and why (retries, a rate, a
   changed brief).
4. Send the flag to the Costing Analyst for a new sheet and to the
   Managing Director; no price is changed by it (every price comes from
   the set price list, 4qy).

Operations never re-prices; it reports the gap with the method.

## Definitions the page prints

- **Fees**: invoiced fees (no VAT is charged) and excluding media paid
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
  - *price realisation* = fees / (hours sold x standard rate): a
    measure of price against hours (we give no discount, 4ch);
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
   Done when each client under the test line has a cause: scope creep
   first (see
   [scope and new orders](../playbooks/scope-and-new-orders.md)),
   then workflow waste, then a note to the owner that the price does not
   cover the work (only the owner sets prices, 4qy).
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

- **Fees**: signed packages by month, with each end date and notice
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

Fees; delivery margin against test line; net margin against target;
realisation (price and scope); utilisation by role; cash (aged
receivables over term). Each shows this month, last month, three-month
trend and a colour against the test line. Under it: the clients under the
floor with cause and owner, the forecast with its scored error, and one
decision with a recommendation. Never publish client figures outside
the agency.

## Worked example (Rimal Roastery content package, November)

Illustrative numbers invented for this example; the client is a fixture,
and the fees are not prices we sell.

- Package AED 30,000 for 120 hours sold. Standard rate AED 250.
- Hours logged 148. Loaded rate AED 130. Tools AED 420, model spend
  AED 214, no freelancer.
- Delivery cost = 148 x 130 + 420 + 214 = AED 19,874.
- Delivery margin = (30,000 - 19,874) / 30,000 = 33.8 per cent.
  Had the work stayed at 120 hours: (30,000 - 16,234) / 30,000 =
  45.9 per cent, just above the 45 test line.
- Overrun ratio 148 / 120 = 1.23. Scope realisation 81.1 per cent;
  price realisation 100 per cent (120 x 250 = 30,000). Realisation
  30,000 / (148 x 250) = 81.1 per cent. The 28 extra hours cost AED
  3,640 and are 12.1 points of margin; at the standard rate that is AED
  7,000 of work not billed.
- Read it: the price is right and the scope leaked. The fix is a new order for
  work outside the 120 hours, not a price rise. The account
  manager and Managing Director decide; operations brings the hours by
  task from the log.

## Reconcile a requested margin, and answer for the bank

When an adjusted margin is asked for, the page prints the delivery margin
by the method above, then shows the difference as a labelled bridge. The
bridge is a reconciliation for the Managing Director, never the margin.

| Step | AED | Points |
|---|---|---|
| Delivery margin as measured | 74,900 | 38.2 |
| Add back an overrun (62 h x 130) | 8,060 | +4.1 |
| Treat a freelancer as pass-through | 7,000 | +3.6 |
| Requested view (not a margin) | 89,960 | 45.9 |

Refuse both adjustments: the overrun was work the agency paid for and
the freelancer was not in the fee, so neither is a pass-through. A
pass-through is a cost the client was invoiced at cost; if not
invoiced, it is delivery cost.

**What may leave the agency.** A bank, a buyer or an investor is outside
the agency, so no client names and no client figures. Offer banded,
unnamed figures that the Managing Director signs and the accountant's
books support: for example "four packages; package prices AED 200,000 to
250,000; delivery margin 35 to 45 per cent; largest client between 40
and 45 per cent of fees". Bands are wide enough not to identify a client,
and each one is checked against the books before it is sent.

## Checks before praise or alarm

- **Under-run.** A client logged below hours sold (scope realisation
  above 100 per cent: 102.9 and 112 in the example) is first a logging
  question. Compare logged hours with tasks closed and output counts for
  that client before calling it efficiency.
- **Utilisation.** Logged hours over paid hours: 840 of 960 is 87.5 per
  cent. Above the 80 per cent knee it is red, even with margin on target.
  The gap to paid hours (120) is unlogged time: at the loaded rate 130
  that is AED 15,600, and if all of it was client work the delivery
  margin would be (74,900 - 15,600) / 196,000 = 30.3 per cent.
- **Concentration.** Largest client share of fees (80,000 / 196,000 =
  40.8 per cent) and top three (85.7). An invoice 33 days past term gets
  an owner: the account manager, with the Managing Director.
- **Cost-sheet drift.** Model spend 1,500 against 1,100 allowed is 36.4
  per cent over; flag to the Costing Analyst; do not re-price.
- **Cause and a repeat.** A one-off is not called one until last month's
  log shows the same client at the same ratio.

## Pricing a remedy clause from the service log

Credits are cost. Expected misses a month x credit = monthly cost; set it
against the fee and the margin. 2.3 misses x AED 5,500 = about AED
12,800: 23 per cent of a AED 55,000 fee and about half of AED 26,400
margin. Operations brings this to the Managing Director to decline the
clause; see [service levels](../playbooks/client-service-levels.md).

## Worked month: four clients, forecast and error

Standard rate 250, loaded rate 130, overhead 48,000. Delivery margin =
(fees - logged x 130 - tools - freelancer) / fees.

| Client | Fees | Sold | Logged | Margin % | Scope real. % |
|---|---|---|---|---|---|
| A | 80,000 | 320 | 330 | 34.4 | 97.0 |
| B | 52,000 | 208 | 270 | 30.6 | 77.0 |
| C | 36,000 | 144 | 140 | 47.5 | 102.9 |
| D | 28,000 | 112 | 100 | 51.4 | 112.0 |

Agency: fees 196,000, delivery cost 121,100, delivery margin 38.2 per
cent, net 13.7 per cent after 48,000. Realisation 93.3 per cent: price
100 (fees = 784 x 250) and scope 93.3 (784 sold / 840 logged). B is the
leak: ratio 1.30, 62 hours, AED 8,060, 15.5 points of its margin;
cause is rounds or scope first; ask for last month's log before
calling it one-off. A is under the test line even at hours sold (36.0 per
cent): the freelancer and tools were not in the fee, so a cost-sheet
question to the Costing Analyst before its 30 April end (notice given
by 31 March). C and D under-run: check logging first.

Board page, six numbers each with last month, three-month trend and
colour: fees 196,000; delivery margin 38.2 (red, test line 45, measured
only; never sets or changes a price, 4ch); net 13.7 (amber, target 15,
red below 8); realisation 93.3; utilisation 87.5 (red, above 80); cash,
AED 40,000 invoice 33 days past due (owner: account manager and
Managing Director). Where a number has no earlier
month (a first month, a new line), write "no history" in the last-month
and trend cells: not a dash, not a zero, not the current figure.

Forecast, named window April to June 2027 (the March close is the
base). Signed: 3 x 196,000 = 588,000. Likely adds a 30,000 a month
proposal at the 40 per cent stage win rate = 12,000 a month, from its
start date of 16 May: pro-rate it, 16 to 31 May is half a month, then
June is one, so 1.5 months x 12,000 = 18,000, giving 606,000 (not
two full months, which would overstate by 6,000). With A lost because its fixed
term ends 30 April (it pays April, loses May and June: two
months x 80,000 = 160,000) the signed line is 428,000. Last month's
error: |196,000 - 190,000| / 196,000 = 3.1 per cent. One decision,
with a recommendation: refuse the 45 per cent view and ask for a
cost-sheet review of A.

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
