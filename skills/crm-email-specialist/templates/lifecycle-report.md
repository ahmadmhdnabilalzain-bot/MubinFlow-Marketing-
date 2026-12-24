# Template: lifecycle-report

**Advice only: not a service we sell.**

Artifact `lifecycle-report`: the monthly email, CRM and WhatsApp
performance report, produced by this role and signed off by the
performance lead; the marketing analyst reads it, and the performance
lead writes the `optimisation-plan` from it. One page of findings, then
tables. Definitions follow
[metrics after MPP](../frameworks/metrics-after-mpp.md).
The block below is the whole structure; an example repeats its headings.

```
# Lifecycle report (`lifecycle-report`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `crm-email-specialist`
- Status: draft | in review | changes requested | signed off
- Built from: `lifecycle-map` v<n>, `email-campaign` v<n>
- Sign-off: `performance-lead`, <YYYY-MM-DD>

## Period
- Month (YYYY-MM) and the data cut-off date (YYYY-MM-DD).

## Headline
- Three lines: owned-channel revenue or pipeline against last month and
  plan, the one thing that moved it, the one decision requested.

## List health
- Sendable list: size and change since last month.
- Growth: by source.
- Held out: contacts excluded from marketing and why.
- Rates: unsubscribe, complaint and bounce (per cent).
- Spam rate: the highest daily value (per cent) and the reputation.

## Flows
| Flow | Entrants | Orders or leads | Revenue (AED) | Per recipient (AED) |
|---|---|---|---|---|
- One row per flow, then the holdout result or "Not applicable:".

## Campaigns
| Send | Audience | Clicks (%) | Orders or leads | Revenue (AED) |
|---|---|---|---|---|
- One row per send, with the best and worst and the reason.

## WhatsApp and SMS
- WhatsApp: sent, delivered, replies, orders or bookings, opt-outs,
  quality rating, messaging tier, spend (AED) and the rate card date.
- Refusal rate: per cent of cash-on-delivery orders refused at the door,
  before and after confirmation, or "Not applicable:" and why.
- SMS: the same fields as WhatsApp, or "Not applicable:" and why.

## CRM and pipeline
- Data quality, every client: duplicate rate and unknown-source share
  (per cent).
- Lead stage, lead-stage clients only: leads by source, first-touch time
  against the rule, qualified rate, win rate by source, stale deals; or
  "Not applicable:" and why when there is no lead stage.
- Reconciliation: one line per source: platform against store or CRM,
  the gap (per cent) and its usual gap.
- Flags: any figure outside its usual range and the action.

## Tests and learnings
- One line per test: hypothesis, sample, result, decision.

## Open items
| Item | Owner | Due |
|---|---|---|

## Hand-off
| To | What they do next | By |
|---|---|---|
| `marketing-analyst` | | |
| `performance-lead` | | |
```
