# Cause analysis: 5 Whys, fishbone, Pareto

Verified: 2026-12-14

Read when an error comes back, a deadline slips twice, or a client
complains and the first answer is "someone slipped". Pick the tool by
the shape of the problem; the wrong tool gives a confident wrong cause.

## Rule

A cause is accepted only when removing it would have stopped the
problem and you can show the evidence in a log, a file or a test. A
cause that names a person is a symptom: ask why the system let it
happen.

## The three tools

5 Whys [S9407]. Ask why repeatedly until you reach a cause the agency
controls. Five is not the point; stop when the answer is a process,
rule, tool or missing check. Use it for a single failure with one
visible chain. Example (invented Dubai agency): the Ramadan post went
out with last year's date. Why? The template was reused. Why? The
calendar tool copies the old post. Why was the date not caught? The
sign-off checklist has no date line. Cause: missing check. Fix: add
the line, add a date scan to the pre-publish step.

Fishbone, or Ishikawa diagram [S9408]. Draw the problem at the head,
group candidate causes on branches (people, method, tools, data,
materials such as client assets, environment such as platform rules),
and gather them by brainstorming [S9408]. Use it when several
causes may work together or the team disagrees. It lists candidates;
it proves none. Mark each candidate "tested", "ruled out" or
"open" with the evidence.

Pareto count. Count defects by cause over 30 to 60 items; the few
causes that make most of the count are the targets. Use it when
there are many repeat errors and one fix budget. It needs a defect
log with a cause code ([quality system](../../playbooks/quality-system.md)).

## Trigger and steps (one hour for a normal case)

Trigger: a defect over the floor, a repeat error, or a complaint.


1. State the problem as a gap from standard: "approved copy had a
   wrong price in 4 of 30 posts; standard is 0".
2. Contain first: stop the leak, fix the live item, tell the owner.
3. Gather the evidence: logs, versions, the actual file, not memory.
4. Pick the tool by the shape (below). Time-box to 60 minutes.
5. Name one cause and one fix that removes it, with owner and date.
6. Check the fix: the same count over the next 30 items.

## Quality gate

The analysis is accepted only if: the problem is stated as a gap with
a count; containment is done; the cause is backed by a log or file
line; the fix removes the cause, not the symptom; the fix has an owner,
a date and a check over the next 30 items; no person's name is the
cause.

## Choosing the tool

- One incident, one chain: 5 Whys.
- Mixed causes or a disputed cause: fishbone, then test each branch.
- Many repeat defects: Pareto, then 5 Whys on the top cause.
- A process that drifts over weeks: control chart ([spc](spc.md)),
  because a drift has no single event to ask "why" about.

## Traps

- Stopping at "human error": the fix is retraining, the error
  returns. Ask what made it easy.
- Five whys as a form: forcing five answers, inventing a chain.
- Several parallel chains hidden in one: if the answers branch, you
  need a fishbone.
- No check after the fix.

## Choosing

Fits: a gap from the standard with data to read. Does not fit: a
failure with a security element (use the
[incident response](../../playbooks/incident-response.md) first),
a disagreement about priorities, or a design choice with no defect.
Near alternative: a blameless review
([service management](service-management.md)) runs the same
reasoning for outages with timeline and actions; use 5 Whys inside
it, not instead. Why not a plain "lessons learned"
meeting: no evidence, no owner, no check.
