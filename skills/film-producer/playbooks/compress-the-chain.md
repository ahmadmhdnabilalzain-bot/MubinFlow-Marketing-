# Playbook: compress a chain, with permits on a short deadline

> Study only: the agency has no staff (4qp). Read the people and hours below
> as a human team's example, never as ours: our capacity is agent runs, model
> limits and spend.

We sell no shoot: every shoot or permit step below is advice for the client.
Verified: 2026-12-14

## Trigger

The chain of steps is longer than the days left, and someone proposes
more staff ("add two producers"); or a shoot needs a permit and the
date is near.

## Inputs

The steps with durations; who does each; which steps wait on someone
outside the studio (client, authority, broadcaster); the permit rule in
`video-production` (`permits-and-consent.md`) and, for the permit
sheet, `compliance` (`outdoor-and-site-permits.md`).

## Steps

1. Split every step into work and wait. Work is hands-on time that more
   people can share. Wait is elapsed time spent on someone else:
   client approval, an authority's permit, a broadcaster's check,
   render queues. Done when each step shows two numbers.
2. Find the critical path: the longest chain where each step needs the
   one before. Worked case, Burj Sands Hotel (fictional): script,
   storyboard, client approval, permits, shoot, edit, client review,
   legal, delivery, 2 working days each except the permit (10 or more): 26
   working days serial. Waits: client approval
   2, permits 10 working days or more (14 calendar), client review 2,
   legal 2. Done when the path and its length are written.
3. Apply staff only where work can be shared. Added people shorten a
   step's work time if it divides (two editors cut two versions at once)
   and never its wait. Each person added costs a handover day
   [judgment]. In the case, staff touch script, storyboard, shoot, edit
   and delivery work; none of the waits move. Done when the new length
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
4. Overlap what does not depend: start the permit application as soon
   as the shot list and locations are fixed, not after client approval
   of the cut; write the legal pre-read while the edit runs; QC while
   the final grade renders. Check each overlap against the dependency:
   an authority that wants the script before it permits makes the script
   a predecessor.
5. Back-plan the permit: shoot date minus the permit lead time minus
   five working days if the authority's time was not read (the compliance
   file says Dubai and Abu Dhabi times were not read) minus the days to
   prepare the application. Never promise a date before the permit is
   held. A fixer's "it is fine" is not a source: cite the authority's
   lead time. Done when the earliest shoot date is a date, not a hope,
   and the answer ends with two lines: apply by <date> and fallback
   <route> ready by <date>.
6. Decide, in this order: (a) move the date to the earliest feasible
   date; (b) change the route for the blocked shot: generate it, film it
   without the drone, or film on private ground where the owner's
   written consent is enough; (c) drop the shot; (d) refuse the date.
   Staff is never the answer to a wait.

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

- Working days left are less than the lead time plus the five-day
  margin: build the fallback in parallel from day one (generate the
  plate, private ground with written owner consent, or drop the shot),
  not after a refusal. Apply on the same day.

- Earliest feasible date within one working day of the ask: accept with
  a named risk; otherwise tell the client today, with options (a) to
  (c), not after the permit is refused.
- A drone shot whose permit is not held by the day before: it is cut
  from the call sheet (see permits and consent), the day is shot
  without it.
- Two producers asked for: say what they can share (prep, call sheets,
  delivery versions) and what they cannot (the waits), with the new
  length computed.

## Worked case: a rooftop shot (fictional)

Dune Ridge Resort wants a rooftop shot in 15 working days; the permit
window is 15 working days plus the five-day margin, and a fixer says it
is fine. Margin is gone, so: apply by today (day 1); fallback is a
generated rooftop plate from a greybox reference, ready by day 6, built
in parallel. If the permit arrives by day 15 the filmed shot replaces
the plate; if not, the plate stands. The fixer's claim is logged, not
relied on.

## Output

A schedule with critical path marked, each wait named with its owner,
the earliest feasible date, and the options with their cost to the date.

## Quality gate

Work and wait are separate columns; the critical path is shown; the
permit date is back-planned from the rule, with its source named.

## Failure modes

- Dividing 18 days by the number of people.
- Starting the permit after the approvals it does not depend on.
- Telling the client the date holds because staff were added.

## Effort

Forty minutes with the schedule open.

## Traps

- Starting the shoot the same week as the permit, with no fallback.
- Compressing by cutting the review gate: a gate is never the saving.
- Assuming a permit's time from a foreign city or a past job: only the
  issuing body's written time counts (see [UAE rates and
  drones](../library/m10/uae-rates-and-drones-today.md)).
- Moving a trigger date after the fallback has started.

## Choosing

- **Run steps in parallel** fits independent steps (a permit and a
  casting); **run in series** fits steps that share an output.
- **A fallback shot** fits a late permit; **a moved date** fits a hero
  aerial where the shot is the film.
- **A licensed house applies** fits every public-place or drone permit;
  the agency does not apply in its own name.
- **Cut scope, not review** fits a deadline that cannot move.
