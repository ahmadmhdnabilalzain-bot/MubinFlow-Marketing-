# Schedule risk simulation and reserve sizing

Verified: 2026-12-13

Read when someone asks "how sure are we of the date", when a date is
fixed by a holiday or a stock arrival, or when you must set a time or
money reserve. A single date from most likely durations is the
middle of nothing: it is usually met less than half the time. A
simulation says how often.

## What the guide says

A public-sector schedule guide (method source only) asks for a
schedule risk analysis: a simulation on a sound critical path network
that predicts the confidence of meeting the date, the reserve of time
needed for a chosen confidence, and the highest-priority risks; the
result goes into the baseline [S6505]. It asks for optimistic, most
likely and pessimistic durations stored on the tasks, and for the
correlation between tasks to be considered [S6505]. It warns that
the risky path may not be the longest path of the static plan [S6505].

## The method, and the script

1. Build the network: tasks, predecessors, calendar
   ([estimate and schedule](../../playbooks/estimate-and-schedule.md)).
2. Give each task three numbers in working days: optimistic o, most
   likely m, pessimistic p. Take them from past tasks of the same
   kind ([estimation norms](../../frameworks/estimation-norms.md));
   p is the day you would be surprised to beat on a bad week, not a
   catastrophe [judgment].
3. Apply by reading `scripts/schedule-sim.mjs plan.json --seed 1 --due N`.
   It draws each duration from a triangular spread, walks the
   network 10,000 times and prints the days reached at 50, 80 and 90
   per cent, the single-point finish, the chance of the due day and
   the share of runs in which each task was on the longest path.
4. Read three things: the gap between the single-point finish and the
   80 per cent day (the reserve), the chance of the promised date, and
   the tasks critical in most runs.
5. Act on the tasks with the highest critical share: shorten the
   spread (split the task, book earlier, remove the wait), not the
   most likely value.
6. Promise the 80 per cent day to the client; keep the 50 per cent
   day as the internal target [judgment].

Run here: [Rimal example](g10-schedule-sim-rimal.md) gives the
numbers. The seed is fixed so the run repeats; another seed moved the
80 per cent day by 0.1 day.

Departing from it: a task list of under five tasks, or one path only,
needs no simulation; add the three-point sum by hand. A plan with
one dominant external wait (a permit) is a table of lead times first
([lead times](lead-times-uae.md)).

Traps:

- Taking o as the best case ever. Draws then cluster too early and
  the reserve is understated.
- Treating tasks as independent when one person does both: if the
  same designer is slow on one she is slow on the next. Correlation
  widens the real spread; the script does not model it, so add a
  day to the 80 per cent figure when two long tasks share a person
  [judgment].
- Reading one run to the decimal. Round to half a day.

## Reserve from the run

Reserve in days = (the confidence day) - (the single-point finish).
In the example: 80 per cent is day 26.3, single-point 20, reserve
6.3 days. Hold it as one buffer at the end or split before the merge
point ([critical path](../../frameworks/critical-path-and-buffers.md)).
It belongs to the project, not to any task: a task that overruns
uses reserve with the decider's consent, in the log.

## Money: expected value of risks

For each logged risk ([risk register](../../frameworks/risk-register.md)):
expected cost = chance x cost if it happens. Example: a reshoot
costs AED 6,000, chance 20 per cent: 1,200. A permit refusal costs
AED 4,000 of rebooking, chance 10 per cent: 400.

Reserve rule [judgment]: hold the sum of expected costs for risks
with a chance of 10 per cent or more, plus the full cost of the single
largest risk. In the example 1,600 + 6,000 = AED 7,600. The sum alone
is only right on average; a project sees few risks, so one full-size
event must be covered.

Trap: a reserve nobody can touch. Write the release rule: who may
spend it, for which logged risk, at which gate.

## Choosing

- Fixed date, five or more tasks, uncertain durations: simulation.
- Cost only, few discrete risks: expected values and the largest-risk
  rule.
- Small job, one path: three-point estimate by hand.
- External waits dominate: lead-time table plus a buffer before the
  wait.

Why not the others: simulating a two-task job adds noise; expected
value alone hides the single big loss; a hand sum on a ten-task network
misses the merge effect that the joint-chance script shows
([joint chance](../../scripts/joint-chance.mjs)).

Guidance for planning, not legal advice; contract penalties are
confirmed with the client's adviser.
