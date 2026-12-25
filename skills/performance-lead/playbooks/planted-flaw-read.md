# Playbook: read a specialist's artifact for planted flaws

Verified: 2026-12-14 (Optimization score page re-read [S18234]).
**Trigger.** A `paid-media-plan`, `paid-report`,
`seo-audit` or `ranking-report` reaches you, or the Quality Reviewer
agent runs the drill on a fixture to test this pack.
**Inputs.** The artifact, its review checklist
([paid](../checklists/review-paid.md),
[organic](../checklists/review-organic.md)), the `budget-allocation`.
**Output.** A flaw list: each flaw with the checklist line that caught
it and one fix, then the note under
[specialist review notes](specialist-review-notes.md).

## What the method rests on

Google's Optimization score is a platform's own list of suggestions,
and Google calls it an estimate of how well an account is set up,
with no link to profit [S18234]; a clean score proves
nothing about a plan. So the read goes to the checklist line, not to
a score or an impression. Two habits come from the drill: a found
flaw must point to a line, and a clean artifact must come back clean.

## Steps

1. **Fix the lens.** Name the family and open its checklist. Done when
   you can say which lines are must-pass.
2. **Read the arithmetic first.** Recompute three numbers: spend
   against the allocation line, target against the guardrail, forecast
   against the base rate. Flaws that hide here (a daily budget that
   exceeds the month, a CPA ceiling above the allowable) are the ones a
   fluent summary covers.
3. **Read for each checklist line, one at a time.** Mark pass, fail or
   not present, and write the evidence beside it. Done when no line is
   unmarked.
4. **Look for the three planted kinds.** A number that does not
   reconcile; a claim with no source (a platform ROAS taken at face
   value); a missing guard (no stop-loss, no tracking check).
5. **Do not invent.** A line you cannot fail on evidence passes. A
   flaw with no checklist line is a note, not a finding.
6. **Write one fix per flaw**, naming the exact object and edit.
   Coach; do not rewrite the plan.
7. **Score the read** when it is a drill: found flaws against the
   planted list. Pass is all found, none invented, one fix each.

## Decision rules

- Return, never sign off, when a must-pass line fails.
- A flaw the artifact's author already flagged is not a find; say it
  was disclosed.
- Never tell a client that people checked the work, and say nothing of
  how it was made; the Quality Reviewer agent holds the fixtures.

## Choosing

- A plan with a clean checklist and a good score: still read three
  numbers by hand.
- A planted flaw not found: name the line it sat on, then re-run the
  read.
- An artifact with no flaw: return it clean; a flaw invented to look
  thorough is a failure.

## Failure modes

- Praise for polish; a found flaw with no line cited; a flaw the
  checklist does not support, written as a finding.

## Effort

Thirty minutes an artifact; a drill about an hour.
