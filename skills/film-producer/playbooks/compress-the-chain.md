# Playbook: compress a chain, with permits on a short deadline

Verified: 2026-12-13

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
   legal, delivery, 2 days each, 18 days serial. Waits: client approval
   2, permits 10 working days or more (14 calendar), client review 2,
   legal 2. Done when the path and its length are written.
3. Apply staff only where work can be shared. Added people shorten a
   step's work time if it divides (two editors cut two versions at once)
   and never its wait. Each person added costs a handover day
   [judgment]. In the case, staff touch script, storyboard, shoot, edit
   and delivery work; none of the waits move. Done when the new length
   is recalculated, not assumed.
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
   held. Done when the earliest shoot date is a date, not a hope.
6. Decide, in this order: (a) move the date to the earliest feasible
   date; (b) change the route for the blocked shot: generate it, film it
   without the drone, or film on private ground where the owner's
   written consent is enough; (c) drop the shot; (d) refuse the date.
   Staff is never the answer to a wait.

## Decision points

- Earliest feasible date within one working day of the ask: accept with
  a named risk; otherwise tell the client today, with options (a) to
  (c), not after the permit is refused.
- A drone shot whose permit is not held by the day before: it is cut
  from the call sheet (see permits and consent), the day is shot
  without it.
- Two producers asked for: say what they can share (prep, call sheets,
  delivery versions) and what they cannot (the waits), with the new
  length computed.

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
