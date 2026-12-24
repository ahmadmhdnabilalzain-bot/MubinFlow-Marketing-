# Playbook: review gates for a generated film

Verified: 2026-12-13

## Trigger

A client wants to approve every shot "so nothing surprises us", or the
date leaves room for only a few client rounds.

## Inputs

Shot count; the date; the client's reply time per round; working days
to the date from the working-week file in `uae-market`; the plan's
attempt budgets
([takes and attempt budget](../frameworks/takes-and-attempt-budget.md));
the animatic rule in [previs and storyboard](previs-and-storyboard.md).

## Steps

1. Count the rounds the date allows. Working days to the date, minus
   the generation days, minus one day for the edit, minus one day of
   slack, divided by the days a client round takes (round down). Worked
   case, Najma Tours (fictional): 12 calendar days is 8 working days; 2
   days to generate 18 shots; 1 to cut; 1 slack: 4 days left; at 2 days
   a round that is 2 rounds. Done when "rounds the date allows" is a
   whole number.
2. Compare with the client's ask. Approving 18 shots one at a time is
   18 rounds if each waits for the last, 36 working days. Show the two
   numbers side by side before anything else. Done when the client has
   seen "18 asked, 2 possible".
3. Put the gates where a change is still free. A change is free before
   the paid call and costs an attempt after it (no planned drafts; two
   attempts a step). So the first gate carries the most:
   - Gate 1, before any paid call: script, look line, every storyboard
     frame, the animatic (always for a film over 30 seconds), the route
     and class of each shot, the rights list and the attempt budget.
     Every "surprise" a client fears is visible here.
   - Gate 2, the cut: all accepted shots in one rough cut with voice
     and titles in place. One consolidated list of notes.
   - No third client gate: a piece has one free round of changes
     (5ba). The fine cut is checked by us, not re-approved.
4. Give the client sight without a vote. A read-only folder updated as
   shots are accepted, comments collected for the next gate. A comment
   that departs from the approved storyboard is a new order, paid first,
   never a veto of a shot already made.
5. Classify the risky shots at Gate 1 and take them out of the "surprise"
   pile: speech and close faces, crowds, readable text, contact (see the
   classes in takes and attempt budget). Each is redesigned, composited from
   the client's files, drawn in code (all readable text) or generated from
   prepared stills before the client sees
   the plan.
6. Write the client's side as obligations: reply within the round length;
   one named approver; a late reply moves the date day for day because
   slack is one day. Done when the plan carries the dates for each gate.

## Review of the attempts

Reviewers are automated checks and model readers, not people; the plan
says so. Review minutes x attempts is hours, and fatigue lowers the
catch rate, so look in stages.

1. Triage every attempt in seconds against a fixed list of killer
   defects: a face, text, hands, a brand mark, a wrong prop, physics.
   One defect rejects it. Done when every attempt is kept or rejected.
2. Full review of the shortlist only (kept attempts, best per shot).
3. An independent second look on a sample of the accepted shots. State
   the limit: a second look by the same reader shares the first look's
   blind spots, so use a different check or reader where one exists.
Worked case (Wadi Mills, fictional): 300 attempts. Full review at 4
minutes each is 20 hours. Triage at 10 seconds is 50 minutes; 60 stay;
full review of 60 is 4 hours; a sample of 10 for the second look is 40
minutes. About 5.5 hours against 20: 14.5 hours saved.

## Choosing between versions

Write the rule before the data: metric, minimum difference, sample,
tie break. Re-cut the cohorts by automated check. Use model readers for
brand feel. Weigh the rights and insurance risk beside the metric. If no
test is possible, the default is the version with the lower rights risk.
Never ask a person for a feel judgment. [judgment]

## Decision points

- The client insists on shot-level approval: offer batch approval at
  Gate 1 of all frames (that is shot-level, before spend), and say each
  extra round after the date allows costs the date. Never accept
  serial per-shot rounds.
- Rounds allowed is 1: the film is a Gate 1 approval plus a final check;
  say so and move the date or cut the shot count.
- A shot fails after Gate 1: the second attempt changes one input; the
  third is the managing director's. The client sees the result at the next gate,
  not a new round.

## Output

The gate table (gate, date, what is shown, what the client may change,
cost of a change), added to the production-plan.

## Quality gate

Rounds allowed is computed, not guessed; Gate 1 holds every storyboard
frame; the price of a change after Gate 1 is stated in attempts.

## Failure modes

- Showing only a script at Gate 1; the surprises arrive at Gate 2.
- Letting Gate 2 run as a new Gate 1.
- Promising "see everything as it is made" with a vote attached.

## Effort

Thirty minutes, then the gate dates sent to the client's approver in
the app (no calls or meetings).
