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
- Planning window: start and end (YYYY-MM-DD to YYYY-MM-DD)
- Fixed dates: each date (YYYY-MM-DD) with its source; "None" if none
- Commitments to the client: one line each: date (YYYY-MM-DD),
  deliverable, agent id who gave it
- What changed: for v2 or later, one sentence with the change id and
  days moved; "Not applicable: first version" for v1
- Budget: monthly media budget, an amount in AED

## Deliverables
Table one | ID | Deliverable | Artifact id | Due | State |
Table two | ID | Owner | Signer |
- One row per roadmap action; every roadmap action has a row
- Owner and signer are agent ids; Signer is a dash when the artifact
  has no sign-off; Due is YYYY-MM-DD
- State: one of queued, in progress, in review, signed off, delivered,
  blocked
- Later phases: each phase name with start and end (YYYY-MM-DD to
  YYYY-MM-DD) and its content in a few words

## Task schedule
- Conventions line first: "Day 0 is <date>. Duration is elapsed working
  days; effort is converted by availability. Start and finish are
  recomputed. Buffer is a row." Rules in
  [table conventions](../playbooks/project-plan.md)
- Added-task count: "<n> roadmap actions, <m> rows, <k> added"
- Recompute: one line, the check run and its result
Table one | ID | Task | Owner | Effort h | Avail | Duration | Class |
Table two | ID | Signer | Outside party | Start | End | After |
- Task: an output noun; Owner is an agent id or `client`; Signer is an
  agent id, a dash where the task has none
- Outside party: a body that is no agent (an ad platform, a regulator)
  named in words, a dash when none
- Duration: elapsed working days, one column; Effort h: hours of work;
  Avail: the owner's share of the week; effort over availability gives
  the duration
- Start and End: day numbers from day 0, each with its date
  (YYYY-MM-DD); After: task ids, a dash for a first task
- Buffer: a row labelled "buffer" after the last path task, with its
  own days
- Class: copy, design, build, sign-off, client approval, filing,
  client input
- Include sign-off, client approval, filing and tracking-test tasks
- Estimate method: one line saying reference class, three-point or norm,
  and any task planned above its norm with the reason

## Critical path and buffers
- Critical path: task ids in order, with total working days; one line
  per chain when chains tie
- Critical path end: the date the last chain ends (YYYY-MM-DD)
- Near-critical tasks: ids with slack of two days or less
- Project buffer: working days, percentage of path, the reason and the
  window (YYYY-MM-DD to YYYY-MM-DD)
- Feeding and calendar buffers: size in days and where they sit
- Forecast date, committed date, gap in days (YYYY-MM-DD, number)
- Date at the 85th percentile when it differs from the forecast

## Calendar
- Client's week: working days and the Friday pattern
- Holidays: each date YYYY-MM-DD with status announced or estimate (UAE
  market pack)
- Ramadan: start date (YYYY-MM-DD) as an estimate, and the hours cut
  per day
- Leave and summer: planned leave and dates away
- Weekend rule: the weekdays removed every week
- Days removed from the working calendar: list of dates (YYYY-MM-DD)
- Announcements: only for a moon-sighted day officially announced, the
  event, Hijri year, date, holiday dates, source and day announced
- Opens: holiday dates the client has said it works (omit if none)

## Responsibility matrix
- One line per deliverable: R, A, C and I, each an agent id in
  backticks; one A; C at most two; never `project-manager` for content

## Capacity
Table | Agent | Week | Planned hours | Available hours | Percent |
- Agent is an agent id; Week is the Monday, YYYY-MM-DD; Percent is a
  number; flag above 80 amber and above 90 red
- Confirmation: the `resource-confirmation` version and its date

## Cadence and escalation
- Daily check: time (HH:MM, Gulf Standard Time); digest time (HH:MM)
- Weekly planning: weekday; report: weekday and time (HH:MM), with
  recipients as agent ids
- Alert thresholds and work-in-progress limits in force
- Escalation ladder: levels with agent ids from org.json
- Change intake: `work-request` and `request-routing` route

## Open items
| Item | Owner | Due |
|------|-------|-----|
- One row per risk, assumption, client input, decision or external
  duration; start the item with its kind
- A risk row gives its score (probability x impact) and its trigger; a
  client-input row gives its stop rule
- Owner: an agent id, `client` or a named person with their role; Due:
  YYYY-MM-DD or a dash

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `operations-manager` | Signs off; confirms availability | YYYY-MM-DD |
| `account-manager` | Chases client inputs; carries date changes | YYYY-MM-DD |
| all | Confirm briefed tasks and due dates | YYYY-MM-DD |
```
