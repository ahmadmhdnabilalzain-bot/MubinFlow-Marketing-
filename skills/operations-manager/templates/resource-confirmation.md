# Template: resource-confirmation

Producer: `operations-manager`. No sign-off step: it stays inside the
agency. Readers: `project-manager` (agents, seats and start date),
`account-manager`, `managing-director` (people, hours and tools). Made
after the onboarding pack; the `project-plan` is built from it later.
Risks and decisions are rows of Open items.

```
# Resources confirmed for a client (`resource-confirmation`)

- Client: <client>
- Version: v<n>, <YYYY-MM-DD>
- Author: `operations-manager`
- Status: draft | in review | released | superseded
- Built from: `proposal` v<n>, `client-brief` v<n>,
  `access-checklist` v<n>, `onboarding-pack` v<n>

## People
Table: person, agent or freelancer; role; weekly available hours;
planned hours weeks 1 to 4; load (%); decision for each above 80 per
cent and who decides it. Include the releasers and reviewers whose
time the plan needs.

## Hours
Scope summary in one paragraph. Table: role, hours per week in months
1, 2 and 3; the overrun ratio used and where it came from. Cost to
serve per month in AED against the retainer (internal only).

## Tools
Table: tool, need, owner, seat held or requested, cost per month in
AED, data classes and region, renewal date (YYYY-MM-DD). Then access:
per asset, owner, second admin, role granted per person (least
privilege), grant date, expiry for freelancers and agents.

## Start date
The earliest date (YYYY-MM-DD) at which People, Hours and Tools are all
true, plus the client's approval time, and the reason for that date.

## Open items
| Item | Owner | Due |
Decisions needed (hire, later start, smaller first phase), dependencies
(access not granted, tools awaiting purchase), risks.

## Hand-off
| To | What they do next | By |
One row each for `project-manager`, `account-manager`,
`managing-director`.
```
