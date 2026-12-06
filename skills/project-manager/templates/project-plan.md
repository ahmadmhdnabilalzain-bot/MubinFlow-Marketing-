# Template: project-plan

Artifact id `project-plan`. Producer: Project Manager. Signed off by:
Operations Manager. Built from `roadmap-90d` and `marketing-strategy`.
Keep the document short; the tracker holds the detail
([documentation standards](../frameworks/documentation-standards.md)).
Example: [Daleel plan](../examples/daleel-project-plan.md).

## 1. Header

- Client, plan name, version (major.minor), issue date, planning
  window. Name the file as the standard says.
- Prepared by, signed off by, sign-off date. A senior leaves the
  sign-off date empty until it exists.
- "What changed" line for versions above 1.0: one sentence, the
  change id, its effect on dates in days.

## 2. Objective and commitments

- Business objective and the KPI with the client's number (for
  example 600 booked jobs a month at no more than AED 45 each).
- Fixed dates with their source (client event, season, permit expiry).
- Commitments made to the client: date, deliverable, who made it.
  A senior lists only commitments that were actually made.

## 3. Deliverables

One row per deliverable: id, name, artifact id, roadmap action, owner,
signer, due date, state. Done when every roadmap action has a row.

## 4. Task schedule

One row per task: id, name (output noun), owner, signer, duration
(working days), start, finish, predecessors, class (copy, design,
build, approval, filing, client input), estimate method (reference
class, three-point, norm), state. Include the approval, filing,
tracking-test and client-input tasks. Mark the critical-path tasks.

## 5. Critical path and buffers

- The critical path as a chain of task ids with total days.
- Project buffer, feeding buffers and calendar buffers, each with
  size in days and the reason for the size.
- Forecast date, committed date and gap. Say what the date is at the
  85th percentile if the client date is earlier.

## 6. Calendar

Weekend pattern for the client, holidays with status (announced or
predicted), Ramadan dates and the reduced hours, planned leave and
the summer period. Done when the plan states which days were removed
from the working calendar ([UAE](../uae.md)).

## 7. Responsibility matrix

Per deliverable: R, A, C (maximum two), I. One A each; never the
Project Manager for content
([work breakdown](../frameworks/work-breakdown.md)).

## 8. Capacity

Per agent per week: planned hours, available hours, percent loaded.
Flag any week above 80 per cent amber and above 90 per cent red.
State which agents the Operations Manager confirmed and when.

## 9. Client inputs and dependencies

Each input the client owes: item, client owner, due date, tasks that
wait for it, stop rule date ([client input chasing](../playbooks/client-input-chasing.md)).
External dependencies (regulator, platform) with their published
durations and the source tag.

## 10. Risks and assumptions

Top five to ten risks with score, owner, trigger and response
([risk register](../frameworks/risk-register.md)); assumptions with
owner and check date.

## 11. Cadence and reporting

Daily check time, weekly planning day, report day and recipients,
alert thresholds in force, WIP limits.

## 12. Change and escalation

How change requests arrive, who decides what, the escalation ladder
with names from `org/org.json`.

## 13. Sign-off

Operations Manager's decision and any conditions. Plan review checklist
attached ([plan review](../checklists/plan-review.md)).
