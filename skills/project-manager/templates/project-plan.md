# Template: project-plan

Artifact id `project-plan`. Producer: Project Manager. Signed off by the
Operations Manager. The plan stays inside the agency: no client
approval, no release. The tracker holds the detail; keep the document
short ([documentation standards](../frameworks/documentation-standards.md)).
Example: [Daleel plan](../examples/daleel-project-plan.md).

```
# Project plan (`project-plan`)

- Client: client name
- Version: v<n> (a whole number), YYYY-MM-DD
- Author: `project-manager`
- Status: draft | in review | changes requested | signed off | superseded
- Built from: `roadmap-90d` v<n>, `marketing-strategy` v<n>,
  `content-pillars` v<n>, `client-brief` v<n>, `onboarding-pack` v<n>,
  `resource-confirmation` v<n>
- Sign-off: `operations-manager`, YYYY-MM-DD

## Objective and commitments
- Objective: the business goal and KPI with the client's number, from
  `marketing-strategy` (a number and a unit)
- Fixed dates: each date (YYYY-MM-DD) with its source
- Commitments to the client: date, deliverable, who gave it
- What changed: for v2 or later, one sentence with the change id and
  days moved; "Not applicable: first version" for v1
- Budget: monthly media budget (AED)

## Deliverables
Table one | ID | Deliverable | Artifact id | Due | State |
Table two | ID | Owner | Signer |
- One row per roadmap action; every roadmap action has a row
- Owner and signer are agent ids; Signer is a dash when the artifact
  has no sign-off; Due is YYYY-MM-DD
- State: one of queued, in progress, in review, signed off, delivered,
  blocked

## Task schedule
Table one | ID | Task | Owner | Days | Class |
Table two | ID | Signer | Outside party | Start | End | After |
- Task: an output noun; Owner is an agent id or `client`; Signer is an
  agent id, a dash where the task has none
- Outside party: a body that is no agent (an ad platform, a regulator)
  named in words, a dash when none
- Days: working days; Start and End are YYYY-MM-DD; After: task ids,
  a dash for a first task
- Class: copy, design, build, sign-off, client approval, filing,
  client input
- Include sign-off, client approval, filing and tracking-test tasks
- Estimate method: one line saying reference class, three-point or norm

## Critical path and buffers
- Critical path: task ids in order, with total working days
- Near-critical tasks: ids with slack of two days or less
- Project buffer: working days, percentage of path and the reason
- Feeding and calendar buffers: size in days and where they sit
- Forecast date, committed date, gap in days (YYYY-MM-DD, number)
- Date at the 85th percentile when it differs from the forecast

## Calendar
- Client's week: working days and the Friday pattern
- Holidays: each date YYYY-MM-DD with status announced or estimate (UAE
  market pack)
- Ramadan: dates as estimate and the reduced hours
- Leave and summer: planned leave and dates away
- Days removed from the working calendar: list of dates

## Responsibility matrix
- One line per deliverable: R, A, C and I, each an agent id in
  backticks; one A; C at most two; never `project-manager` for content

## Capacity
Table | Agent | Week | Planned hours | Available hours | Percent |
- Agent is an agent id; Week is the Monday, YYYY-MM-DD; Percent is a
  number; flag above 80 amber and above 90 red
- Confirmation: the `resource-confirmation` version and its date

## Cadence and escalation
- Daily check: time (HH:MM, Gulf Standard Time)
- Weekly planning day and report day, recipients as agent ids
- Alert thresholds and work-in-progress limits in force
- Escalation ladder: levels with agent ids from org.json
- Change intake: `work-request` and `change-order` route

## Open items
| Item | Owner | Due |
|------|-------|-----|
- One row per risk (score), assumption, client input, decision or
  external duration; start the item with its kind
- Owner: an agent id or the client's role; Due: YYYY-MM-DD

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `operations-manager` | Signs off; confirms availability | YYYY-MM-DD |
| `account-manager` | Chases client inputs; carries date changes | YYYY-MM-DD |
| all | Confirm briefed tasks and due dates | YYYY-MM-DD |
```
