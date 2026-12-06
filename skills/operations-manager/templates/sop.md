# Template: sop

Producer: `operations-manager`. Sign-off: `managing-director`. Readers:
every agent. An `sop` signed off by the Managing Director is adopted by
the Operations Manager alone; a change that widens a release level, a
limit or a standing release is outside it and goes to a person.
Risks, decisions and dependencies are rows of Open items.

```
# Standard operating procedure (`sop`)

- Client: <client the SOP serves, or "agency-wide">
- Version: v<n>, <YYYY-MM-DD>
- Author: `operations-manager`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: <artifact ids and v<n>>, then plain words for observed
  runs and logs
- Sign-off: `managing-director`, <YYYY-MM-DD>

## Identity
SOP id, title (verb and object), owner and backup (agent ids), review
date (YYYY-MM-DD), who and what it applies to and does not apply to.

## Purpose
One sentence: the outcome and the error it prevents.

## Trigger and inputs
What starts it (event, time, request) and the artifact ids needed
before step 1.

## Roles
Who does, who signs off, who releases, who is told. Name roles.

## Tools and access
Each tool, the account type and the permission level used.

## Steps
Numbered, seven to fifteen. One action each, starting with a verb,
naming tool and field, then the done-condition in italics.

## Decision points
If-then rules with thresholds and who to hand to.

## Quality gate
What is checked, by whom, with what evidence, and the fail action.
Link the checklist.

## Guardrails
Hard "never" rules only.

## Failure modes
What goes wrong, how to spot it, what to do.

## Outputs and records
Artifact id produced, where stored, what is logged, retention.

## Time and service level
Expected effort and the longest wait at each hand-off.

## Change log
Table: date, version, change, reason, signer.

## Test record
Who tested, when (YYYY-MM-DD), what they asked, what was fixed.

## Open items
| Item | Owner | Due |
Risks, decisions still open and dependencies the reader must know.

## Hand-off
| To | What they do next | By |
One row for the roles that follow the SOP and who trains them.
```
