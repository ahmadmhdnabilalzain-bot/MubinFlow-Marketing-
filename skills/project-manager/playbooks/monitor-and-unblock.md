# Monitor, alert and unblock

Verified: 2026-12-14. Updates are prepared and timed before the event
[S15510]; the review after it is blameless, with tracked actions
[S15511]. Dates and limits are house rules [judgment].

## Trigger

A threshold in [status and alerts](../frameworks/status-and-alerts.md)
trips: a task is late, blocked, ageing, or a queue is full.

## Inputs

Tracker state, the `task-log`, the item's brief, the plan, risk
register, agent load.

## Steps

1. **Classify the item.** On the critical path, near-critical or free
   (slack over two days). Done when the class is written next to the
   alert.
2. **Find the cause in this order**: missing input; unclear brief;
   waiting for a signer; capacity; technical problem; external
   (platform, regulator, client). Done when one cause is named.
3. **Ask the owner for one line**: what is blocking, what is needed,
   by whom, by when. Done when the answer has a name and a date.
4. **Remove the block** by the cheapest path:
   - missing input: Account Manager asks the client
     ([client input chasing](client-input-chasing.md));
   - unclear brief: fix the brief, reset the due date, log rework;
   - signer queue: ask the signer to review in order of critical path;
   - capacity: reassign or defer a non-critical item;
   - technical: ask the Operations Manager for the Web Developer;
   - external: log it, set a check date, keep the schedule buffer.
5. **Log it.** A block, a backward move or a cancellation gets a
   `task-log` row with its reason ([template](../templates/task-log.md)).
6. **Re-forecast.** Recompute the critical path; set the colour. Done
   when the report shows the new forecast and buffer.
7. **Escalate on the ladder** if the block outlives its clock.

## Escalation ladder

- **Level 0**: owner and Project Manager, same day.
- **Level 1**: the blocker's owner or signer (24 hours).
- **Level 2**: Operations Manager, when a critical task is late two
  working days, a buffer is two thirds used, or an agent cannot cover.
- **Level 3**: Account Manager and Managing Director through the
  Operations Manager, when the client date or scope is at risk.
- Clock: move up a level at each missed next-action date, never
  skipping the level that can solve it.

## Decision points

- Fix by adding people: only when the task splits cleanly; else a
  late task gets later
  ([critical path and buffers](../frameworks/critical-path-and-buffers.md)).
- Fix by cutting scope: propose to the Account Manager with the KPI
  impact; do not cut silently.
- Fix by working through the weekend: not an option the plan uses; it
  is an exception that the Operations Manager signs off, and a signal
  that the plan was wrong.
- Client-owned delay: stop the owner's clock, start the client item's
  clock, and move the date through
  [change control](change-control.md) after the stop rule.

## Quality gate

Every alert has: item, owner, cause, impact, action, date. Every red
is acknowledged by the Operations Manager within one working day.

## Output

Updated task state and forecast; alert message in the format of
[status and alerts](../frameworks/status-and-alerts.md); entry in the
`status-report`.

## Failure modes

- Chasing the symptom (the date) rather than the cause.
- Escalating late to look competent; escalate on the clock.
- Escalating everything; the ladder stops being read.
- Blame in alerts. Write facts and actions.

## Effort

15 to 30 minutes per incident; a critical-path block takes priority
over all planning.

## Choosing

Pick the unblock step by the cause [judgment].

- Waiting on the client: chase by the ladder, then offer a decision
  with a default date. Does not fit waiting on an agent: reassign.
- Waiting on an approval: ask the signer, then the signer's deputy.
- Waiting on a supplier: confirm the booking, then use the alternative.
- Near alternative: wait one more day. Why not: a blocked item still
  holds a work-in-progress slot; the wait is not free.
- Trap: reporting a blocked task as "in progress".
