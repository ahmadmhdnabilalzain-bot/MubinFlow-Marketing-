# Template: work-request

A client request turned into an internal brief, produced by the Account Manager.
It has no sign-off step and stays inside the agency. The standard it must meet
is in [Brief standard](../checklists/brief-standard.md). Process:
[Request to brief](../playbooks/request-to-brief.md).

```
# Client request turned into an internal brief (`work-request`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `account-manager`
- Status: draft | in review | changes requested | superseded
- Built from: `client-brief` v<n>, `proposal` v<n>, `roadmap-90d` v<n>

## Request
The client's words, verbatim, with sender, date (YYYY-MM-DD) and channel.
Voice notes as a transcript; never edited.

## Purpose
"The client wants X so that Y", Y a business outcome; goal metric, target and
baseline; who judges success (name and role).

## Ask
Deliverables with format, size, language and quantity; audience; the one
message and call to action; mandatories and exclusions.

## Scope check
One value: in scope | in scope over volume | out of scope; the scope line
quoted; for out of scope, the `change-order` id.

## Constraints
Delivery, review and live dates (YYYY-MM-DD); budget (AED) or hours; assets
supplied and missing; client approver and delegate; regulated reviews with
lead times in working days.

## Assumptions
Each assumption, marked confirmed | not confirmed, with how it will be
confirmed.

## Open items
| Item | Owner | Due |
|---|---|---|
One row per question sent to the client, risk, dependency on client assets and
feasibility confirmation still owed by a specialist.

## Hand-off
| To | What they do next | By |
|---|---|---|
| `project-manager` | Slot the work into the plan and confirm a date | date |
| `creative-director` | Give creative direction where work is creative | date |
| `performance-lead` | Say whether media or measurement is affected | date |
```
