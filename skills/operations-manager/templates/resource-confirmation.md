# Template: resource-confirmation

Producer: `operations-manager`. No sign-off and no release step: it
stays inside the agency. Readers: `project-manager` (agents, seats and
start date), `account-manager`, `managing-director` (people, hours and
tools). Made after the onboarding pack; the `project-plan` is built from
it later. In every table each column has a value in each row; a cell is
a dash only where the template says so. People named are an agent id,
`client` or a named person with their role.

```
# Resources confirmed for a client (`resource-confirmation`)

- Client: <client>
- Version: v<n>, <YYYY-MM-DD>
- Author: `operations-manager`
- Status: draft | in review | superseded
- Built from: `proposal` v<n>, `client-brief` v<n>,
  `access-checklist` v<n>, `onboarding-pack` v<n>

## People
Table: person or agent (an agent id, or a named person with their
role, for example "Dr Reem, medical director"; a person at the client is
written that way too), role, available hours per week, planned hours
per week (average of weeks 1 to 4), load (%), decision, who decides
(agent id or named person with role). For an agent, available hours
and load may be a dash (elastic capacity); planned hours is then the
time its output needs from the client's release and the
automated readers. Every row above 80 per cent has a
decision other than "hold".

## Hours
Scope summary (one paragraph). Table: role, hours per week in month 1,
month 2, month 3. Overrun ratio used and where it came from. Cost to
serve in AED per month for months 1 and 3, the retainer in AED, and the
margin (%) each month. Internal only.

## Tools
Two tables. Seats: tool, need, owner (agent id), seat (held | requested
| excluded). Terms: tool, cost per month (AED), data classes (what
personal or client data enters it), region, renewal date (YYYY-MM-DD).
Cost and renewal date may be a dash
only for a tool marked excluded. Then two access tables. Owners: asset,
owner (`client` or named person with role), second admin. Grants:
asset, person or agent, holder type (agent | staff | freelancer |
client), role granted, grant date (YYYY-MM-DD), expiry (YYYY-MM-DD for
a freelancer; a dash for any other holder type, whose access ends at
the leaver steps).

## Start date
The date (YYYY-MM-DD); the earliest date at which People, Hours and
Tools are all true; the client's approval time in working days; the
date of the first review by the client; the reason for the date.

## Open items
| Item | Owner | Due |
Decisions needed (hire, later start, smaller first phase), dependencies
(access not granted, tools awaiting purchase) and risks. Due is a date
or a dash.

## Hand-off
| To | What they do next | By |
One row each for `project-manager`, `account-manager` and
`managing-director`. By is a date or a dash.
```
