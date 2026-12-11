# Estimate and schedule

## Trigger

A task list exists without durations, or a change alters durations or
the order of work.

## Inputs

The task list from [build the project plan](project-plan.md), the
cycle-time log, agent availability, the calendar facts in
[UAE](../uae.md).

## Steps

1. **Pick the method per task.** If 10 or more similar items are in
   the log, use the reference class; otherwise use the three-point
   estimate; if neither fits, use the norm range and mark the task
   `norm` ([estimation norms](../frameworks/estimation-norms.md)). Done
   when each task shows its method.
2. **Ask owners, not themselves.** Send the owning agent the task and
   brief draft; collect O, M, P in working days. Done when every task
   has numbers from its owner or a flagged norm.
3. **Add the non-work time.** Insert approval and hand-off tasks with
   the service levels agreed for them (internal sign-off 1 day, client
   approval 3 days planned). Done when every handover has a duration.
4. **Build the calendar.** Mark non-working days: weekend, announced
   holidays, estimated holidays flagged as estimates, Ramadan reduced
   hours, planned leave. Done when working days are counted against
   this calendar, not a 5-day week.
5. **Forward and backward pass**; find the critical path and slack
   ([critical path and buffers](../frameworks/critical-path-and-buffers.md)).
   Done when the path from start to the fixed date is listed.
6. **Place buffers**: project buffer at the end, feeding buffers where
   chains join, calendar buffer before fixed dates. Done when each is
   a visible line in the plan, not folded into tasks.
7. **Level the load.** Delay non-critical tasks to fix agents over 90
   per cent; never delay critical tasks without telling the
   Operations Manager.
8. **Compare to the wish date.** Done when the plan states the
   forecast date, the committed date and the gap in days.
9. **Give the verdict first.** When the wish date is fixed by the client
   (press, launch, venue), write "holds", "holds only if" or "does not
   hold" and the gap in days above the schedule, with options costed in
   days and AED (see the "fixed date" section of [critical path](
../frameworks/critical-path-and-buffers.md)). Done when no plan
   leaves without the verdict line.
10. **Publish dates as ranges outwards**: tell the client the date at
   the 85th percentile or the end of the project buffer, never the
   expected date.

## Decision points

- Owner estimate is 30 per cent below the log's median: ask what is
  different. If nothing, use the log.
- Owner gives only one number: ask for the pessimistic case before
  accepting; a single number is a commitment, not an estimate.
- Predicted holiday not yet confirmed: schedule as non-working and
  note "estimate". When confirmed and shorter, return the days to
  the buffer, not to scope; moon sighting decides Islamic holidays [S20].
- Ramadan: reduced hours cut daily capacity, so convert long tasks to
  working hours, not days (two hours less per day in the private
  sector [S1]).
- Two agents' tasks need one signer on the same day: stagger.

## Quality gate

Forecast date, committed date and buffer consumption shown; critical
path named; no task scheduled on a non-working day; no agent over 90
per cent.

## Output

The schedule section of the `project-plan`
([template](../templates/project-plan.md)).

## Failure modes

- Estimates given by the Project Manager for work it does not do.
- Buffers eaten silently by padding in task durations. Detect:
  total plan length equals the sum of task durations with no buffer
  lines.
- Weekday assumptions: tasks on Saturday or on a Friday where the
  client works a half day ([UAE](../uae.md)).
- Late holiday announcement ignored. Re-run the calendar when dates
  are confirmed.

## Effort

1 to 2 hours for a 90-day plan; 15 minutes to re-run after a change.
