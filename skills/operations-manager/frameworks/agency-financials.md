# Agency financials: P&L, margin, spend, forecast

Verified: 2026-12-10

Use for the monthly money view that the Managing Director and the
board act on. Definitions and test lines come from the managing-director
pack's agency-economics file (delivery margin test line 45 per cent,
measured only; never sets or changes a price (4ch); target 55; net
margin target 15, red below 8).
Operations does not set prices or test lines: a price is the
owner's fixed price (run spend is a delivery plan and a burn
measure only; it never sets or discounts a price), and Operations
measures against it, says early when a client or the agency crosses
one, and prepares the decision. The Managing Director (the owner's
seat) signs the numbers that leave the agency.

## What a senior owns

We have no staff. The cost of work is agents, makers (picture, film,
voice) and tools, plus supplier bills, counted from real spend.

1. One monthly page that ties three things: money (fees, cost, margin),
   runs (planned on the cost sheet, run, redone) and risk
   (concentration, cash, renewals). Numbers first, then the decision.
2. Margin per client, per service line and for the agency, with the
   method printed under every number.
3. Spend against the sheet: what the work cost beside what was planned.
4. A three-month forecast that is rebuilt every month and scored
   against what happened.
5. The refusal to publish a margin that leaves out run costs,
   supplier bills, or work run outside an order.

## Sources of numbers, and who gets them

- Fees invoiced: accountant's books or invoice list; a person exports
  a CSV and the agent reads it.
- Actual spend: the run log (see
  [cost control](../playbooks/cost-control.md)) and the provider and
  tool bills.
- Planned spend: the Costing Analyst's cost sheet for each package
  sold (see "Actual spend against the cost sheet").
- Supplier bills and overhead bills: the accountant or owner supplies
  them; the agent never reads the bank.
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

- **Fees**: invoiced fees (no VAT is charged), excluding media paid
  through to platforms; show pass-through on its own line.
- **Delivery cost**: the actual spend on agents, makers and tools
  logged to the client, plus its supplier bills.
- **Delivery margin** = (fees - delivery cost) / fees. Gross margin per
  client uses the same formula [S81].
- **Net margin** = (fees - delivery cost - allocated overhead) / fees
  [S81]. Overhead is allocated by share of fees, said so.
- **Spend against the sheet** = actual spend on agents, makers and
  tools / the cost sheet's figure for the same work [S85]. Above 1.00
  the work cost more than planned; name the cause (retries, a rate, a
  changed brief, work outside the order). We give no discount (4ch).
- **Cost to serve**: delivery cost plus the share of shared tools and
  hosting that the client uses. Name the share rule (by spend or by
  fees).
- **Rate card**: the unit price of each model, maker and tool, with the
  date read; update it when a provider changes a price.

## Method, step by step

1. **Close the month's inputs.** Fees, run log, provider and tool
   bills, supplier invoices, overhead. Done when each has a date and a
   source, each bill agrees with the run log, and each gap is listed.
2. **Compute per client.** Fees, delivery cost, delivery margin and
   spend against the sheet. Done when each client has one line and the
   method is printed.
3. **Rank clients by margin** [S81]. Work both ends: the bottom (price,
   scope, maker choice, or exit) and the top (what makes it work).
   Done when each client under the test line has a cause: scope creep
   first (see
   [scope and new orders](../playbooks/scope-and-new-orders.md)),
   then wasted runs, then a note to the owner that the price does not
   cover the work (only the owner sets prices, 4qy).
4. **Roll up to the agency.** Fees, delivery margin, overhead, net
   margin, and spend against each provider's monthly cap, with the 80
   per cent warning line. Done when the agency lines equal the sum of
   the client lines plus overhead.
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
- **Cost**: agent, maker and tool spend at its three-month trend;
  supplier bills due; tool renewals in the next 90 days (see
  [tool governance](../playbooks/tool-governance.md)); VAT and tax
  payments from the [calendar](corporate-admin-calendar.md).
- **Load**: planned runs against provider caps and the review queue, so
  a forecast margin and a forecast overload are read together.
- **Score**: forecast error = |actual - forecast| / actual, by line,
  each month. Two months above 15 per cent means the method is wrong
  and is fixed before the next forecast [judgment].

## The board page: six numbers

Fees; delivery margin against test line; net margin against target;
spend against the sheet; spend against the cap; cash (aged receivables
over term). Each shows this month, last month, three-month trend and a
colour against the test line. Under it: the clients under the floor
with cause and owner, the forecast with its scored error, and one
decision with a recommendation. Never publish client figures outside
the agency.

## Worked example (Rimal Roastery content package, November)

Illustrative numbers invented for this example; the client is a fixture,
and the fees are not prices we sell.

- Package fee F (no price is set yet, 5ca). Cost sheet: AED 16,234 of
  agent, maker and tool spend. No supplier bill.
- Actual from the run log and bills: AED 19,874.
- Delivery margin = (F - 19,874) / F. At the sheet: (F - 16,234) / F.
- Spend against the sheet 19,874 / 16,234 = 1.22. The overrun cost AED
  3,640 of margin.
- Read it: the sheet was right and the scope leaked. The fix is a new
  order for work outside the package, not a price rise. The account
  manager and Managing Director decide; operations brings the runs by
  task from the log.

## Reconcile a requested margin, and answer for the bank

When an adjusted margin is asked for, the page prints the delivery margin
by the method above, then shows the difference as a labelled bridge. The
bridge is a reconciliation for the Managing Director, never the margin.

| Step | AED | Points |
|---|---|---|
| Delivery margin as measured | 74,900 | 38.2 |
| Add back an overrun on one client | 8,060 | +4.1 |
| Treat a supplier bill as pass-through | 7,000 | +3.6 |
| Requested view (not a margin) | 89,960 | 45.9 |

Refuse both adjustments: the overrun was work the agency paid for and
the supplier bill was not in the fee, so neither is a pass-through. A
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

- **Under-run.** A client whose spend is well under the sheet is first
  a logging question. Compare the run log with the provider bills and
  the outputs delivered before calling it efficiency.
- **Cap.** AED 114,100 spent against a cap of AED 130,000 is 87.8 per
  cent: red above 80, even with margin on target.
- **Untraced spend.** Provider bills of AED 129,700 against 114,100 in
  the run log leave AED 15,600 untraced; if all of it was client work
  the delivery margin would be (74,900 - 15,600) / 196,000 = 30.3 per
  cent.
- **Concentration.** Largest client share of fees (80,000 / 196,000 =
  40.8 per cent) and top three (85.7). An invoice 33 days past term gets
  an owner: the account manager, with the Managing Director.
- **Cost-sheet drift.** Model spend 1,500 against 1,100 allowed is 36.4
  per cent over; flag to the Costing Analyst; do not re-price.
- **Cause and a repeat.** A one-off is not called one until last month's
  log shows the same client at the same ratio.

## Pricing a remedy clause from the service log

Credits are cost. Expected misses a month x credit = monthly cost; set it
against the fee and the margin. 2.3 misses x 10 per cent of the fee
= 23 per cent of it: about half of a 48 per cent
margin. Operations brings this to the Managing Director to decline the
clause; see [service levels](../playbooks/client-service-levels.md).

## Worked month: four clients, forecast and error

Overhead 48,000. Delivery margin = (fees - actual spend - supplier
bills) / fees. Actual is agents, makers and tools.

| Client | Fees | Sheet | Actual | Supplier | Margin % |
|---|---|---|---|---|---|
| A | 80,000 | 44,200 | 45,500 | 7,000 | 34.4 |
| B | 52,000 | 28,040 | 36,100 | 0 | 30.6 |
| C | 36,000 | 19,420 | 18,900 | 0 | 47.5 |
| D | 28,000 | 15,160 | 13,600 | 0 | 51.4 |

Agency: fees 196,000, delivery cost 121,100, delivery margin 38.2 per
cent, net 13.7 per cent after 48,000. Spend against the sheet 114,100 /
106,820 = 1.07. B is the leak: ratio 1.29, AED 8,060 over, 15.5 points
of its margin; cause is rounds or scope first; ask for last month's log
before calling it one-off. A is under the test line even at its sheet
(36.0 per cent): the supplier bill was not in the fee, so a cost-sheet
question to the Costing Analyst before its 30 April end (notice given
by 31 March). C and D under-run: check logging first.

Board page, six numbers each with last month, three-month trend and
colour: fees 196,000; delivery margin 38.2 (red, test line 45, measured
only; never sets or changes a price, 4ch); net 13.7 (amber, target 15,
red below 8); spend against the sheet 1.07; cap used 87.8 per cent
(red, above 80); cash, AED 40,000 invoice 33 days past due (owner:
account manager and Managing Director). Where a number has no earlier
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

- Margin shown without all run costs: reconcile the run traces to the
  model and tool bills each month; an untraced bill means the margin
  is flattered [judgment].
- Averaging hides a loser: always show the client list, not only the
  agency total.
- A ratio read without its cause: say what moved it.
- A forecast that only goes up: score it.
- Fees in one currency and costs in another: model prices are in US
  dollars; convert at the month's rate and note it (see
  [cost control](../playbooks/cost-control.md)).

## Related

[Cost control](../playbooks/cost-control.md) holds model and tool
spend; [cost per piece](../playbooks/cost-per-piece-and-messages.md)
holds unit costs; [ops review](../playbooks/ops-review.md) carries this
page as its money section.
