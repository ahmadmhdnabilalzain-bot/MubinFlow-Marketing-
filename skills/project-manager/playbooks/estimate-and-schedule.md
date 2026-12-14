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
9a. **A date that cannot hold.** Work the back-plan before the verdict
   (worked case: [Ras Al Khaimah launch](
../library/worked-examples/rak-launch-date-cannot-hold.md)):
   1. Back-plan from the due date in working days (UAE week, holidays,
      leave); run `node scripts/back-plan.mjs --due <date> --days <n>
      [--holidays d1,d2] [--brief-start <date>]`. Compare the start it
      gives with the brief's own dates, kick-off and campaign window;
      name any contradiction in days. Done when the gap is a number.
   2. Preview rule: the first preview goes out at least five days
      before the due date; the client has 48 hours; revisions come
      back in 24. Splitting a hero piece to run in parallel is allowed;
      the finished piece still gets its five-day preview. Never
      shorten the preview.
   3. Options, each with days, the decider and the answer date, priced
      as a line from the costing analyst's cost sheet x 5, never your
      own rate: a second resource, a corrected render by the
      generation agents, a staged opening. With no cost sheet, write
      "not priced: cost sheet from the costing analyst".
   4. Verdict first: "holds", "holds only if" or "does not hold".
      Done when the first line is the verdict and the gap in days.
10. **Publish dates as ranges outwards**: tell the client the date at
   the 85th percentile or the end of the project buffer, never the
   expected date.
11. **Run the independence test** before multiplying chances where two
   paths join ([independence test](
../frameworks/critical-path-and-buffers.md#independence-test)):
   1. List what each path shares: team, approver, supplier, tool, week
      of leave. Done when the shared list is written.
   2. Nothing shared: the joint chance is the product. Shared resource
      or approver: the product misstates it; the joint chance lies
      between the product and the lower of the two. Give both figures.
      Run `node scripts/joint-chance.mjs <p1> <p2> [--shared]
      [--buffer-days n]`.
   3. Promise the date at the product's confidence (the lower figure)
      and say which assumption you made and what would change it.
      Done when the line "assumed X; changes if Y" is in the plan.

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

## Hand-in check

- Is the verdict the first line, with the gap in days?
- Does the back-plan start agree with the brief's kick-off and window?
- Is the preview at least five days before the due date, unshortened?
- Is every option priced from the cost sheet x 5, or marked not priced?
- Is the assumption behind each joint chance written, with what
  would change it?
- Is the one free revision left off every price, carried by the agency?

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

## Choosing

Pick the estimating method by what you know about the work
[judgment].

- **Work type done many times, history exists**: Reference class from past
  actuals. Why not the others: A fresh bottom-up ignores the overruns you
  already had.
- **New work, parts known**: Three-point per task, summed on the critical
  path. Why not the others: A single figure hides the spread.
- **New work, parts unknown**: Analogy to the nearest past job, then widen the
  range. Why not the others: Task detail on unknown work is false precision.
- **Fixed date set by the calendar**: Back-schedule from the date, then test
  fit. Why not the others: Forward scheduling hides the miss until late.

- Reference class fits weekly content or a standard report. It does not
  fit a first-time channel; there use analogy and say the range is wide.
- Three-point fits a build with named tasks. It does not fit work whose
  tasks will change: re-estimate at each gate.
- Add buffer once, at the end of a chain, not inside each task; padded
  tasks are spent by the work (see critical path and buffers).
- Trap: giving the client the best case. Give the date you hold at 85
  per cent and say what would move it.
