# Template: task-log

Artifact id `task-log`. Producer: Project Manager. No sign-off step.
Consumers: the Project Manager, Operations Manager and Account Manager,
who read it for rework and cycle time
([delivery metrics](../frameworks/delivery-metrics.md)). One row per
task state change, appended in time order, never edited: a wrong row is
corrected by a new row that says so in the reason column. States and
who may make each move are in the
[task state machine](../frameworks/task-state-machine.md).

## Columns

- `task_id`: the tracker id, for example T21.
- `artifact_id`: the artifact the task produces, from
  `org/artifacts.json`; `none` for work with no artifact.
- `owner`: the agent doing the work, by agent id.
- `from_state`: queued, in progress, in review, signed off,
  delivered, blocked or cancelled.
- `to_state`: one of the same states.
- `timestamp`: ISO date and time in Gulf Standard Time, for example
  2027-01-20T10:20.
- `reason`: blank for a normal forward move; mandatory for a backward
  move, a block (blocker, blocker owner, next check date), a
  cancellation (change id) and a correction.

## How a senior fills it

- Write the row at the time of the change, from the tracker event, not
  from memory at the end of the week.
- The mover is the agent allowed to make that move; if another agent
  made it, write the row and raise an alert.
- Keep reasons to one line with a fact: "three captions promise a
  result", not "needs work".
- Check each Friday that every task in progress has a last row inside
  the week; a gap is a zombie task.

## Example rows

Fields in column order, one row per line:

- T21, copy-deliverable, copywriter, queued, in progress,
  2027-01-19T09:05, no reason.
- T21, copy-deliverable, copywriter, in progress, in review,
  2027-01-20T10:20, no reason.
- T21, copy-deliverable, copywriter, in review, in progress,
  2027-01-20T15:40, "3 captions promise a result".
- T21, copy-deliverable, copywriter, in progress, blocked,
  2027-01-21T11:00, "price list; blocker client; check 2027-01-22".
