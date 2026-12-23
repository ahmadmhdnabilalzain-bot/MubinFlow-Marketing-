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
- Built from: `client-brief` v<n>, `proposal-draft` v<n>, `roadmap-90d` v<n>

## Request
Sender (name and role); date (YYYY-MM-DD); channel; then the client's words,
verbatim, nothing else. Voice notes as a transcript; never edited.

## Purpose
Wants: what the client asks for. So that: the business outcome. Goal metric;
target; baseline; judged by (name and role).

## Ask
Per deliverable: name, format, size, language, quantity. Then: audience; the
one message; call to action; mandatories (what must appear); exclusions.

## Scope check
Result: in scope | in scope over volume | out of scope. Scope line: quoted.
Source: document and section. Use by this request: the quantity it takes.
New order: the `request-routing` id, or "none" when the result is in scope.

## Constraints
Delivery date, review date, live date (YYYY-MM-DD); hours; media budget (AED
a month); assets supplied; assets missing, each as asset, who brings it (agent
id or named person with role) and the date it arrives (YYYY-MM-DD); client
approver and delegate (name and role); regulated reviews with lead times in
working days, or "Not applicable:" and why.

## Assumptions
Each assumption, marked confirmed | not confirmed, with how it will be
confirmed.

## Open items
| Item | Owner | Due |
|---|---|---|
One row per question sent to the client, risk, dependency on client assets and
feasibility confirmation still owed by a specialist. Owner is an agent id,
`client` or a named person with role. Due is a date (YYYY-MM-DD) or a dash.

## Hand-off
| To | What they do next | By |
|---|---|---|
| `project-manager` | Slot the work into the plan and confirm a date | date |
| `creative-director` | Give creative direction where work is creative | date |
| `performance-lead` | Say whether media or measurement is affected | date |
```
