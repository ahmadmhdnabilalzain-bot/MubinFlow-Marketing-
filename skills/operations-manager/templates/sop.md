# Template: sop

Producer: `operations-manager`. Sign-off: `managing-director`. Readers: every
agent. A signed-off `sop` is adopted by the Operations Manager alone; a change
that widens a release level, a limit or a standing release is outside it
and goes to the Managing Director or the client's release. In every
table each column has a value in each row; a cell is a dash only where
the template says so. People named are an agent id, `client` or a named
person with their role.

```
# Standard operating procedure (`sop`)

- Client: <client the SOP serves, or "agency-wide">
- Version: v<n>, <YYYY-MM-DD>
- Author: `operations-manager`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `<artifact-id>` v<n>, ... (ids and versions only)
- Sign-off: `managing-director`, <YYYY-MM-DD>

## Identity
Bullets: SOP id; title (verb and object); owner and backup (agent
ids); review date (YYYY-MM-DD); applies to; does not apply to;
evidence (the observed runs and logs the steps were written from).

## Purpose
One sentence: the outcome and the error it prevents.

## Trigger and inputs
What starts it (event, time, request) and the artifact ids needed
before step 1.

## Roles
One line per part, each naming agent ids, `client` or a named person
with role: Does; Signs off; Releases; Told.

## Tools and access
Each tool, the account type and the permission level used.

## Steps
Numbered, seven to fifteen. One action each, starting with a verb,
naming tool and field, then the done-condition in italics.

## Decision points
If-then rules with thresholds and who to hand to.

## Quality gate
One line per part: Checked (what); By (agent id or named person with
role); Evidence (what proves it); On fail (the action).

## Guardrails
Hard "never" rules only.

## Failure modes
What goes wrong, how to spot it, what to do.

## Outputs and records
Artifact id or log produced, where stored, what is logged, retention in
months.

## Time and service level
Expected effort per run in minutes; the longest wait at each hand-off in
minutes; the hours and days the wait is counted in (HH:MM to HH:MM,
weekdays).

## Change log
Table: date (YYYY-MM-DD), version (v<n>), change, reason, signer (agent
id).

## Test record
Bullets: tester (agent id or named person with role); date
(YYYY-MM-DD); what they asked; what was fixed.

## Open items
| Item | Owner | Due |
Risks, decisions still open and dependencies the reader must know. Due
is a date or a dash.

## Hand-off
| To | What they do next | By |
One row: `all` (the consumers are every agent) and what they do next.
Add rows for roles with a specific next action. By is a date or a dash.
```
