# Cost control

**Trigger:** monthly close; a spend alert; a price change by a vendor
or model provider; per-client margin below target; a new client.

**Inputs:** run logs with token cost, tool inventory, freelancer
invoices, time entries, packages per client.

**Output:** a cost section in the `ops-review` and any decision note.

## Cost per client

`cost = allocated tools + model spend + freelancers + staff hours x
rate`. Allocate shared tools by active seats or by task count, and
say which. Margin = package minus cost. Done when each client has a
line and the method is stated. Do not publish client figures outside
the agency.

## Steps

1. Pull model spend by agent, client and run from the jobs' usage files
   (the gateway's record; no hand-kept spend log, see
   [usage recording](usage-recording.md)). Done
   when the total matches the provider invoice within 5 per cent, the
   agency's working rule for tool and model spend [judgment] (the
   [measurement](../../measurement/SKILL.md) pack holds the 2 per cent
   tolerance for ad platform spend, which this is not); investigate
   larger gaps.
2. Compare each client with its budget and the three-month trend.
   Flag any client above its budget or rising over 20 per cent
   without added scope [judgment].
3. Find the driver: runs per deliverable, tokens per run, retries,
   model choice, cache hit rate (see
   [AI agents](../frameworks/ai-agent-operations.md)).
4. Apply levers in order: remove waste (retry loops, duplicate runs);
   use cheaper models for simple steps; cache repeated prompt prefix;
   batch non-urgent work at the batch discount [S13]; trim context;
   only then reduce scope. Nobody changes a price by hand.
5. Subscriptions: seats unused in 60 days, duplicate tools, annual vs
   monthly, renewals (see
   [tool governance](tool-governance.md)).
6. Freelancers: compare cost per accepted item with an agent or staff
   (see [resource models](../frameworks/resource-models.md)).
7. Report: total, per client, per category, trend, three actions
   with expected saving and risk.

Agency-level margin, realisation and the forecast:
[agency financials](../frameworks/agency-financials.md). Scope leaks:
[scope and new orders](scope-and-new-orders.md). Cost per
approved piece and WhatsApp message cost:
[cost-per-piece-and-messages](cost-per-piece-and-messages.md).

## Prices and caps

Model prices are per million tokens and differ by model, with cache
reads far cheaper than base input and a 50 per cent batch discount
[S13]. The price list changes; read it live each month and keep the
date in the report [S13]. Account tiers have monthly spend caps that
stop requests until the month turns [S14]; keep headroom. A cheaper
model that fails more often is dearer per accepted item.

## Decision points

- Margin below target on a client: first check scope creep; then
  workflow waste; then tell the Managing Director. The owner alone sets
  prices.
- A saving that cuts quality: reject unless first-pass yield holds.
- Currency: provider prices are in US dollars; convert at the
  month's rate and note it [judgment].

## Failure modes

- Counting only direct costs: omit staff time and margins look
  better than they are.
- Budget used for the first half of the month: pace by week.
- Unbounded loop: spend spike in one run. Detect with the 70 per cent
  alert and the hard stop.

**Effort:** two hours monthly.
