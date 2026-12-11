# Workload and capacity planning

**Trigger:** a client is proposed or expands; someone is out; a
campaign peak (Ramadan, Eid, December gifting, summer peak); the
load report shows a person above 80 per cent.

**Inputs:** `project-plan` per client, `task-log`, `change-order`, time
entries, calendar and leave, run logs, resource list with roles and
rates, UAE calendar.

**Output:** a capacity table for the next four to eight weeks in the
`ops-review`, and an allocation note to the project manager.

## Steps

1. List real available hours per person per week: contracted hours
   minus leave, public holidays, meetings and admin. In Ramadan use
   the reduced hours (see uae.md). Done when every name has hours.
2. List demand: planned hours per task from the `project-plan`,
   scaled by the historic overrun ratio (actual divided by estimate,
   from the effort record; use 1.25 if no history [judgment]). Done
   when every task has hours and the ratio is stated.

   The effort record is the host's, one row for each finished task:
   `client`, `task`, `agent`, `artifact`, `kind` (work, review,
   sign-off, meeting, consult, escalation), `jobRef`, `runs`, `cost`,
   `startedAt` and `endedAt`. Read it with `artifact_read` on
   `ops-review`, part `effort`, for a `period`. It books runs and model
   cost, not hours typed by anyone: say so where a figure stands for
   effort, and never type a row yourself.
   Two more views are the host's. Part `capacity` gives runs and model
   cost by agent for this period and the last, the open tasks by agent
   and a flag where open tasks pass twice the average finished in a
   period; part `hot-list` gives the open tasks in working order. A
   flag is a reason to look, not a verdict.
3. Compute load per person: demand divided by available hours. Done
   when each person has a weekly percentage. Target 80 per cent or
   less; 70 per cent where urgent requests are common [judgment]
   (see [utilisation](../frameworks/utilisation-queues.md)).
4. Mark every cell above 80 per cent. For each: move work, shift a
   date, add a freelancer or an agent, or accept with the reason and
   the name of the person who decides. Done when no red cell is silent.
5. Check skills fit: Arabic copy, video, development, medical
   review. Done when each task has a named person who can do it.
6. Check the constraint stage first (see
   [theory of constraints](../frameworks/theory-of-constraints.md));
   it gets the lowest load.
7. Test the plan against one shock: one person out for a week, or
   one urgent request. Done when the plan survives with a stated
   slip.
8. Publish the table and the decisions. Done when the project manager
   confirms receipt.

## New client test (before the proposal is signed)

Ask the Managing Director for the scope; compute added hours by role
for months 1 to 3 (onboarding is heavier). If any role would pass 80
per cent, the proposal must include a hire, a freelancer or a later
start date. Do not accept the account and hope.

## Decision points

- Agent capacity is elastic but its output waits for the client's release
  (release level, LEDGER 4a) and a check by automated readers: count the
  releaser's hours as demand.
- A person's load looks low but their queue is long: investigate
  batching or interruptions.
- Leave: approved leave is never reassigned work "just this once".

## Quality gate

Hours reconcile to a calendar; every red cell has an owner and a
decision; the ratio of overrun is shown.

## Failure modes

- Planning at 100 per cent: no room for variability, so every delay
  cascades.
- Estimates never compared to actuals: build the ratio from time
  entries.
- Counting the part-time or shared person in two plans.

**Effort:** one to two hours per cycle.
