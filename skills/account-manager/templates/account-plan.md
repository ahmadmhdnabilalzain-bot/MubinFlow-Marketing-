# Template: account-plan

Account health and growth plan, produced by the Account Manager and signed off
by the Managing Director agent. It stays inside the agency. Refreshed quarterly
and on any red status; two pages. Process:
[Account health and growth](../playbooks/account-health.md).

```
# Account health and growth plan (`account-plan`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `account-manager`
- Status: draft | in review | changes requested | signed off | superseded
- Built from: `client-report` v<n>, `engagement-log` v<n>,
  `agency-scorecard` v<n>, `account-plan` v<n-1>
- Sign-off: `managing-director`, YYYY-MM-DD

## Account summary
Sector, services, start date, term, fee (AED a month), media budget (AED a
month), renewal date (YYYY-MM-DD), team. One line of the client's own words.

## Goals and results
Each goal: target, baseline from `client-brief`, actual, status (ahead | on
track | behind), and whether it is the primary goal.

## Health
Five scores, each 0 to 20 with its evidence; total (0 to 100) and band
(green | amber | red); last three totals; the weakest dimension; churn signals
present, each with a date.

## Stakeholders
Each person: role (economic buyer | day-to-day contact | approver | blocker),
attitude (champion | neutral | sceptic), last contact (YYYY-MM-DD); gaps.

## Commercial position
Invoiced, paid and overdue days; effective hourly rate against target
(percent); absorbed hours; account margin against target (percentage points);
pending `change-order` ids.

## Growth
Each opportunity: trigger, business case in the client's goal metric and, for
money, in contribution (AED), cost (AED), probability (judgment), date to
raise. Apply the stop rule: none while the primary goal is under 90 percent
of target or health is under 60.

## Next quarter
What we stop, start and continue; the renewal proof pack; the review date
(YYYY-MM-DD, 120 days before renewal); what we trade in negotiation.

## Open items
| Item | Owner | Due |
|---|---|---|
One row per risk with its save action, per decision needed (from the Managing
Director or the client) and per top action. Due is YYYY-MM-DD.

## Hand-off
| To | What they do next | By |
|---|---|---|
| `managing-director` | Sign off; join the review if high-value | date |
```

Rules (outside the block):

- Every score and claim has evidence: a date, a document, a number.
- A red account goes to the Managing Director within one working day.
- Value upsell cases on contribution, never on revenue or gross margin.
