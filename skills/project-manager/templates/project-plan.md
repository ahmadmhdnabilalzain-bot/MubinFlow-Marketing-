# Project plan (`project-plan`)

Header for the file (fill in; leave out lines that do not apply):

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `project-manager`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `roadmap-90d` v<n>, `marketing-strategy` v<n>,
  `client-brief` v<n>, `onboarding-pack` v<n>,
  `resource-confirmation` v<n>
- Sign-off: `operations-manager`, <date>

The plan stays inside the agency; it has no client approval or
release line. The tracker holds the detail; keep the document short
([documentation standards](../frameworks/documentation-standards.md)).
Example: [Daleel plan](../examples/daleel-project-plan.md).

## Objective and commitments

- Business objective and the KPI with the client's number, taken from
  `marketing-strategy`.
- Fixed dates with their source (client event, season, permit expiry).
- Commitments made to the client: date, deliverable, who made it. A
  senior lists only commitments that were actually made.
- "What changed" line for versions above v1: one sentence, the change
  id, its effect on dates in days.

## Deliverables

One row per deliverable: id, name, artifact id, roadmap action, owner,
signer, due date, state. Done when every roadmap action has a row.

## Task schedule

One row per task: id, name (output noun), owner, signer, duration
(working days), start, finish, predecessors, class (copy, design,
build, sign-off, client approval, filing, client input), estimate
method (reference class, three-point, norm), state. Include the
sign-off, client approval, filing, tracking-test and client-input
tasks. Mark the critical-path tasks.

## Critical path and buffers

- The critical path as a chain of task ids with total days.
- Project buffer, feeding buffers and calendar buffers, each with
  size in days and the reason for the size.
- Forecast date, committed date and gap. Say what the date is at the
  85th percentile if the client date is earlier.

## Calendar

Weekend pattern for the client, holidays with status (announced or
estimate, from the `uae-market` pack), Ramadan dates and reduced
hours, planned leave and the summer period. Done when the plan states
which days were removed from the working calendar ([UAE](../uae.md)).

## Responsibility matrix

Per deliverable: R, A, C (maximum two), I. One A each; never the
Project Manager for content
([work breakdown](../frameworks/work-breakdown.md)).

## Capacity

Per agent per week: planned hours, available hours, percent loaded.
Flag any week above 80 per cent amber and above 90 per cent red. Name
the agents the `resource-confirmation` covers and its date.

## Cadence and escalation

Daily check time, weekly planning day, report day and recipients,
alert thresholds in force, WIP limits; the escalation ladder with
agent ids from `org/org.json`; how change requests arrive
(`work-request`, `change-order`).

## Open items

One row each; start the item with its kind so the table sorts:
`risk` (score, trigger, response), `assumption` (check date),
`client input` (client owner, stop rule date), `decision` (decider),
`external` (regulator or platform duration with source tag).

| Item | Owner | Due |
|------|-------|-----|
| risk R1: <cause, event, effect>; score; trigger | <agent> | <date> |

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| `operations-manager` | Sign off; confirm agent availability | <date> |
| every agent | Read the plan; confirm briefed tasks and due dates | <date> |
| `account-manager` | Chase client inputs; carry date changes | <date> |
