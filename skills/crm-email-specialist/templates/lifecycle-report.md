# Lifecycle report (`lifecycle-report`)

- Client: <client>
- Version: v<n>, <YYYY-MM-DD>
- Author: `crm-email-specialist`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `lifecycle-map` v<n>, `email-campaign` v<n>,
  `optimisation-plan` <week>
- Sign-off: `performance-lead`, <date>

The monthly email, CRM and WhatsApp performance report, read by the
marketing analyst. One page of findings, then tables. Definitions follow
[metrics after MPP](../frameworks/metrics-after-mpp.md).

## 1. Period

- Month, data cut-off date.

## 2. Headline (three lines)

- Revenue or pipeline from owned channels against last month and the
  plan; the one thing that moved it; the one decision requested.

## 3. List health

- Sendable list size (consented, not suppressed, engaged in 12 months),
  change, growth by source, unsubscribe and complaint rates, hard
  bounces. Spam rate and reputation from Postmaster, with dates.

## 4. Flows

- One row per flow: entrants, revenue per recipient, conversion,
  unsubscribe rate, change versus last month, action.
- Holdout result if run; say if directional.

## 5. Campaigns

- One row per send: audience, clicks, revenue or bookings, guardrails.
  Best and worst, with the reason a senior would give.

## 6. WhatsApp and SMS

- Delivered, replies, bookings, opt-outs, quality rating, messaging
  tier, spend against the rate card read that month.

## 7. CRM and pipeline

- Leads by source, first-touch time against the rule, qualified rate,
  win rate by source, stale deals, duplicate rate, unknown-source share.

## 8. Tests and learnings

- Each test: hypothesis, sample, result, decision.

## Open items
| Item | Owner | Due |
|---|---|---|
| Each risk with its signal | <name> | <date> |
| Inputs needed from other roles, by artifact id | <name> | <date> |

Checks: every figure has a definition; no open-rate claim without the
Apple caveat.

## Hand-off
| To | What they do next | By |
|---|---|---|
| `marketing-analyst` | Fold into the monthly report | <date> |
| `performance-lead` | Decide the one request in the headline | <date> |
