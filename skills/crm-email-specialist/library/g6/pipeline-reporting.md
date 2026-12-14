# Pipeline reporting: stages, conversion, velocity, forecast

Verified: 2026-12-13

Marketing's report ends where sales' report begins. A senior reads the
pipeline as one chain, so each stage has an owner, a definition and a
conversion rate. This extends the [sales
SLA](../../frameworks/sales-marketing-sla.md).

## When to use, and when not

Use for any B2B or high-value client with a sales team. Not for
low-ticket ecommerce, which reads orders and revenue per recipient.

## The measures

- **Stage conversion**: deals that reach stage N+1 divided by deals
  that reached stage N, for a cohort created in one month. Never
  divide this month's wins by this month's leads.
- **Cycle length**: median days from creation to close, by source.
  Median, not mean: a few slow deals skew the mean.
- **Velocity**: (open deals × average value × win rate) ÷ cycle
  length in days. A relative index to compare months, not a forecast.
- **Weighted pipeline**: the sum of deal value times the stage's
  historic win rate. Use history from at least 20 closed deals per
  stage; below that, say "too few to weight".
- **Source to revenue**: marketing-sourced and marketing-influenced
  pipeline, each defined in writing before the first report.
- **Leakage**: where deals stall or go lost, with the loss reason
  picklist filled.

## Rules: rule, start, depart, trap

1. **Define stages with exit criteria** that a second person can
   check ("proposal sent" has a document attached). Trap: stages
   that mean different things to each rep.
2. **Snapshot weekly.** Pipeline changes in place; without a snapshot
   you cannot compare. Start: export the stage counts every Monday.
3. **Cohort, not calendar.** Start: group by creation month. Depart:
   a short-cycle business can use the quarter. Trap: counting wins
   from old deals as this month's success.
4. **Source integrity.** Original source is set once and locked
   ([lead sources](../../frameworks/lead-source-taxonomy.md)); influenced is
   tracked apart.
5. **Say what is missing.** If the sales team does not fill loss
   reasons, report that as a finding with the share blank.
6. **Currency.** AED, with the rate and date for any other currency.

## Platform notes

HubSpot deals have pipelines and stages; Zoho has Deals and
Forecasts; Salesforce has Opportunity stages and forecast categories
[S6110][S6113]. Each exposes history differently: read the account.
Report tools: the platforms' own, or Looker Studio on a CRM export
(free; not run here).

## Choosing

- **Stage-conversion cohort table** fits any sales process with 30 or
  more deals a quarter; not a firm that closes five a year.
- **Weighted forecast** fits a team with stable history; not a new
  business.
- **Simple won, lost, open count and value** fits a very small
  pipeline; misleads once there are many stages.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Definitions written; cohort method; snapshot kept; weights shown with
their sample size; blanks reported; currency stated.
