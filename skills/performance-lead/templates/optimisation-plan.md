# Optimisation plan template

Artifact `optimisation-plan`. Producer: `performance-lead`. No sign-off:
it is the weekly decision record, acted on by the SEO, PPC, CRO and
CRM-email specialists, the Account Manager, the Project Manager and the
Web Developer. Method: [weekly review](../playbooks/weekly-review.md).
Worked example: [Daleel weekly plan](../examples/daleel-optimisation-plan.md).

```
# Optimisation plan (`optimisation-plan`)

- Client: client name as in the brief
- Version: v<n>, YYYY-MM-DD (one per week)
- Author: `performance-lead`
- Status: draft | superseded
- Built from: `performance-report` v<n>, `lifecycle-report` v<n>,
  `paid-report` v<n>, `ranking-report` v<n>, `budget-allocation` v<n>

## Week and verdict
- Week: date range in UAE time and the days excluded for lag.
- Verdict: ahead | on track | behind | at risk, with the one number
  that decides it.

## Reconciled position
- Business-side result: orders, qualified leads or booked jobs, month
  to date and last week, against the goal.
- Platform-claimed against business-side: the ratio and the measurement
  pack tolerance it is held against.
- Deflated return by channel: a number per channel.
- Month-end forecast: low, base and high, and the driver.
- Pacing: ratio per channel and the cause of any ratio outside 0.85 to
  1.10.

## Channel status
- One line per channel: green | amber | red against its guardrail,
  spend in AED, cost per qualified result in AED, deflated return,
  marginal return where known, learning state and last edit date.

## Diagnoses
- One entry per red or persistent amber channel: the layer (tracking,
  traffic, creative, offer, landing page, follow-up), the evidence and
  the test that rules it in or out.

## Decisions this week
- At most three decisions, each with: the change (from what to what, by
  how much), why (the number and the layer), owner and due date, the
  metric and read date, and the reversal rule.

## Not changing
- Items held and the reason: channels in learning, tests still reading,
  noise-level moves.

## Tests and lead quality
- Tests running: test, metric, status and next read date.
- Lead quality: median response time in minutes, qualified rate, spam
  rate and the outcome-upload status.

## Actions by specialist
- One block per specialist (`seo-specialist`, `ppc-specialist`,
  `cro-specialist`, `crm-email-specialist`): do this week (exact object,
  exact edit, due date), do not touch, report back (metric, day,
  format), dependencies.

## Message for the account manager
- Three lines: verdict, what we are changing, what we need from the
  client.

## Open items
| Item | Owner | Due |
| --- | --- | --- |
| Risk, alert, ask of the client or unknown | agent id or role | YYYY-MM-DD |

## Hand-off
| To | What they do next | By |
| --- | --- | --- |
| `seo-specialist` | Actions in its block | YYYY-MM-DD |
| `ppc-specialist` | Actions in its block | YYYY-MM-DD |
| `cro-specialist` | Actions in its block | YYYY-MM-DD |
| `crm-email-specialist` | Actions in its block | YYYY-MM-DD |
| `account-manager` | Takes the message and asks to the client | YYYY-MM-DD |
| `project-manager` | Updates dates and dependencies | YYYY-MM-DD |
| `web-developer` | Page or tag work named in a block | YYYY-MM-DD |
```
