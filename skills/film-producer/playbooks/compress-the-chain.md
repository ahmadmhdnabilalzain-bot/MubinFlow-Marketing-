# Playbook: compress a chain on a short deadline

Verified: 2026-12-14

## Trigger

The chain of steps is longer than the days left, and someone proposes
more staff ("add two producers").

## Inputs

The steps with durations; who does each; which steps wait on someone
outside the studio (client, broadcaster).

## Steps

1. Split every step into work and wait. Work is hands-on time that more
   people can share. Wait is elapsed time spent on someone else:
   client approval, a broadcaster's check,
   render queues. Done when each step shows two numbers.
2. Find the critical path: the longest chain where each step needs the
   one before. Worked case, Burj Sands Hotel (fictional): script,
   storyboard, client approval, generation, edit, client review, legal,
   delivery, 2 working days each: 16 working days serial. Waits: client
   approval 2, client review 2, legal 2. Done when the path and its
   length are written.
3. Apply staff only where work can be shared. Added people shorten a
   step's work time if it divides (two editors cut two versions at once)
   and never its wait. Each person added costs a handover day
   [judgment]. In the case, staff touch script, storyboard, generation,
   edit and delivery work; none of the waits move. Done when the new length
   is recalculated, not assumed.
3b. Fit the hours. (1) Productive hours available = working days x
   productive hours per day [judgment] minus fixed approval days. (2)
   Serial hours. (3) Hours after overlap. (4) The gap: hours after
   overlap minus hours available. (5) Split only the shareable work
   (checks, packaging, versions) across named people and re-total;
   each person added costs a handover [judgment]. (6) The result is a
   number that fits, with its float (available minus needed, over
   available). Float under 10 per cent [judgment] is fragile: name the
   first thing to drop (the drop order). Waits never shrink. Worked
   case (Kanz Oud, fictional): 10 versions in 6 working days at 6
   productive hours is 36 available; serial work is 52 h; overlap
   (QC while the grade renders, packaging while QC runs) takes it to
   42 h; the gap is 6 h. Export, loudness check and packaging of the
   10 versions (14 h) split between two named people: 14 becomes 8
   plus a 1 h handover, so 42 - 14 + 9 = 37 h. Still 1 h over, so drop
   the two lowest-value versions first: 29 h, float 7 h (19 per cent),
   fits. Done when the answer is hours that fit, the float and the
   drop order.
4. Overlap what does not depend: write the legal pre-read while the
   edit runs; QC while the final grade renders. Check each overlap
   against the dependency: a reviewer who wants the script first makes
   the script a predecessor.
5. Back-plan each outside wait: deadline minus the wait minus the work
   left. Never promise a date that rests on an answer not yet given.
6. Decide, in this order: (a) move the date to the earliest feasible
   date; (b) change the route for the blocked shot; (c) drop the shot;
   (d) refuse the date. Staff is never the answer to a wait.
7. When the observed waits run past the plan, fix the decision rule
   today: "if the external answer is not back by day X, release the
   digital first or move the dependent date." (a) Compute X: apply by reading
   `scripts/trigger-date.mjs <spec.json>` with the deadline, the steps
   left (working days of work after the answer), today, the best,
   likely and worst waits in working days, and any days off. X is the
   deadline minus the steps left. (b) Show the float for the best,
   likely and worst waits: working days between the answer's arrival
   and X; negative means the rule fires. (c) Never ask the client to
   wait on silence: the rule and X go to the client today as a date,
   and on X the action follows without a new ask. (d) The parallel
   check starts today: the digital versions are checked and packaged
   while the answer is awaited. Done when X, three floats, the one-line
   rule and the parallel start date are written.
   Worked case, Qaryat Spices (fictional): the broadcaster's answer is
   awaited; deadline Thu 13 May 2027, 6 working days of work after the
   answer, today Mon 26 April. X is Wed 5 May. Waits of 5, 9 and 14
   working days arrive on 3, 7 and 14 May: float +2, -2 and -7. The
   likely wait already misses, so the rule is: if no answer by Wed 5
   May, release the digital versions on 6 May and move the broadcast
   date; the digital check runs from today.

## Decision points

- Working days left are less than the chain: build the fallback in
  parallel from day one, not after a refusal.
- Earliest feasible date within one working day of the ask: accept with
  a named risk; otherwise tell the client today, with options (a) to
  (c).
- Two producers asked for: say what they can share (prep, delivery
  versions) and what they cannot (the waits), with the new length
  computed.

## Output

A schedule with critical path marked, each wait named with its owner,
the earliest feasible date, and the options with their cost to the date.

## Quality gate

Work and wait are separate columns; the critical path is shown; each
outside wait has its owner and date.

## Failure modes

- Dividing 18 days by the number of people.
- Telling the client the date holds because staff were added.

## Effort

Forty minutes with the schedule open.

## Traps

- Compressing by cutting the review gate: a gate is never the saving.
- Moving a trigger date after the fallback has started.

## Choosing

- **Run steps in parallel** fits independent steps; **run in series**
  fits steps that share an output.
- **A fallback shot** fits a shot that waits on outside input; **a moved
  date** fits a hero shot the film cannot lose.
- **Cut scope, not review** fits a deadline that cannot move.
