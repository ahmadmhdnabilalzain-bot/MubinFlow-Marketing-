# Template: sop

Artifact id `sop`. Producer: Operations Manager. Signed off by the
Managing Director. Each line says what a senior fills in.

## Header
- Title: verb and object ("Publish an approved post").
- SOP id, version, date, owner, backup owner, review date.
- Applies to: roles, clients, agents. Does not apply to: what is out.

## Purpose
- One sentence: the outcome and the error it prevents.

## Trigger and inputs
- What starts it (event, time, request) and the artifact ids needed
  before step 1.

## Roles
- Who does, who approves, who is told. Name roles, not people.

## Tools and access
- Each tool, the account type, the permission level used.

## Steps
- Numbered. One action each, starting with a verb, naming the tool
  and field. After each step the done-condition in italics ("done
  when the status reads Approved"). Seven to fifteen steps.

## Decision points
- If-then rules with thresholds and who to escalate to.

## Quality gate
- What is checked, by whom, with what evidence, and what to do on
  fail. Link the checklist.

## Guardrails
- Hard "never" rules only (never publish without the recorded
  approval).

## Failure modes
- What goes wrong, how to spot it, what to do.

## Outputs and records
- Artifact id produced, where it is stored, what is logged.

## Time and service level
- Expected effort and the maximum wait at each hand-off.

## Change log
- Date, version, change, reason, approver.

## Test record
- Who tested, when, what they asked, what was fixed.
