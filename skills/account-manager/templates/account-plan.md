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
Sector; services; start date (YYYY-MM-DD); length of the current order in
months (`termMonths`); fee (`price not set yet` until set); media budget (AED a
month); end date of the current order (`renewalDate`; we have no renewal,
one order at a time); team as agent ids.
One line of the client's own words.

## Goals and results
Each goal naming: target; baseline from `client-brief`; actual; status (ahead
| on track | behind); primary or secondary.

## Health
Five scores, each 0 to 20 with its evidence; total (0 to 100) and band
(green | amber | red); the last three monthly totals with their dates
(YYYY-MM-DD); the weakest dimension; churn signals present, each with a date
(YYYY-MM-DD).

## Stakeholders
Each person: role (economic buyer | day-to-day contact | approver | blocker),
attitude (champion | neutral | sceptic), last contact (YYYY-MM-DD); gaps.

## Commercial position
Invoiced (AED); paid (AED); unpaid orders; hours worked against hours on the
cost sheet (percent); extra hours a month (each a new order); pending
`request-routing` ids, or "none".

## Growth
Each opportunity naming: trigger; business case in the client's goal metric;
contribution (AED a year); working (the arithmetic behind it); cost (AED);
probability (low | medium | high); date to raise (YYYY-MM-DD). Apply the
stop rule: none while the primary goal is under 90 percent of target or
health is under 60.

## Quarterly review
The last signed `roadmap-90d` (id and version) and its objective count. One
row for every objective of it, none left out: objective; measure; target;
result (or "Not known:" and how it is found); source of the result (a
document and version); what changes next quarter.

## Next quarter
What we stop, start and continue; the proof of results
(`renewalProofPack`); the review date (YYYY-MM-DD, 120 days before the
current order ends); what we trade in negotiation.

## Open items
| Item | Owner | Due |
|---|---|---|
One row per risk with its save action, per decision needed (from the Managing
Director or the client) and per top action. Owner is an agent id, `client` or a
named person with role. Due is a date (YYYY-MM-DD) or a dash.

## Hand-off
| To | What they do next | By |
|---|---|---|
| `managing-director` | Sign off; join the review if high-value | date |
```

Rules (outside the block):

- Every score and claim has evidence: a date, a document, a number.
- A red account goes to the Managing Director within one working day.
- Value upsell cases on contribution, never on revenue or gross margin.
