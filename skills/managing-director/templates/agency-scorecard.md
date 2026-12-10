# Template: agency-scorecard

Artifact `agency-scorecard`. Producer: Managing Director, monthly, by the
fifth working day. No sign-off step and it stays inside the agency.
Method: [monthly agency review](../playbooks/monthly-agency-review.md).
Thresholds are fixed in the first scorecard of the year and changed only
at the annual review; defaults are in [agency economics](
../frameworks/agency-economics.md).

```
# Agency scorecard (`agency-scorecard`)

- Client: none (agency-wide; accounts are rows)
- Version: v<n>, <YYYY-MM-DD> issued
- Author: `managing-director`
- Status: draft | superseded
- Built from: `client-report` v<n> per top-five account, `ops-review`
  v<n>, `account-plan` v<n>; finance close, time and CRM exports

## Cut-off and sources
Month, data cut-off <YYYY-MM-DD>, source of each section.

## Headline
Table, one row per metric: metric | now | prior month | 12-month
average | limit | status (G | A | R) | owner (agent id). Rows: revenue
in AED thousand, delivery margin %, net margin %, cash in months of
fixed cost, overdue above 45 days in AED thousand, utilisation %,
largest client share %, first-time approval %, cost per approved
piece in AED (by output type, with its prior month).

## Money
Revenue in AED: fees, project, pass-through, each shown apart.
Delivery margin and net margin: month and year to date, in %.
Reason for the margin change: one or two causes, with the account.
Cash: invoiced, collected, overdue over 30 and 60 days in AED, days
sales outstanding, cash in months of fixed cost.
Largest overdue invoice: client, AED, days overdue.
Forecast: for each of the next three months, AED committed, likely,
possible.

## Accounts
Top five clients by revenue as % of total; largest share; clients above
the cap.
Per account: client | health (G | A | R) | reason | next action.
Renewals due in 90 days; notices received.

## Delivery
On-time delivery %; first-time approval %; client-reported errors;
escalations opened and closed (counts).
Cause of approval misses: the main cause, in one line.
Result against target per account: client | measure | result | target.

## People and capacity
Utilisation % by role, humans and AI agents apart; hours over plan by
account; unplanned work %; freelancer spend in AED; vacancies and
key-person dependencies.

## Pipeline
By stage: stage | count | value in AED a month | probability %.
Coverage: a ratio of pipeline to next quarter's target (1.00 means
equal; it can exceed 1); wins and losses with reasons.
Pitch hours: hours, and as % of delivery hours.

## Incidents
Platform bans, data incidents, complaints, policy rejections, legal
notices, as a table: date | account | effect | owner, one row each. If
there are none, one line: "None in the month."

## Open items
| Item | Owner | Due |
|---|---|---|
| red metric: action and expected effect | agent id | date |
| top five risks and change since last month | agent id | date |
| decisions taken, with reversal trigger | agent id | date |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `operations-manager` | act on capacity and process rows | date |
| `account-manager` | act on account rows | date |
| `creative-director` | act on quality rows | date |
| `performance-lead` | act on channel rows | date |
```
