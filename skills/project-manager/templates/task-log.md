# Template: task-log

Artifact id `task-log`. Producer: Project Manager. No sign-off. The
Operations Manager and the Marketing Analyst read it for rework and
cycle time ([delivery metrics](../frameworks/delivery-metrics.md)).
One row per task state change, appended in time order and never edited:
a wrong row is corrected by a new row that says so in the reason. States
and who may make each move are in the
[task state machine](../frameworks/task-state-machine.md). Example:
[Daleel log](../examples/daleel-task-log.md).

```
# Task log (`task-log`)

- Client: client name
- Version: v<n> (a whole number), YYYY-MM-DD
- Rows to: YYYY-MM-DD
- Author: `project-manager`
- Status: draft | in review | released
- Built from: `project-plan` v<n>

## Rows
Table one | n | task_id | artifact_id | owner | from | to |
Table two | n | timestamp | reason |
- n: the row number, the same in both tables; task_id: the tracker id;
  artifact_id: an artifact id or none
- owner: the agent doing the work, an agent id or `client`
- from and to: one of queued, in progress, in review, signed off,
  delivered, blocked, cancelled
- timestamp: YYYY-MM-DD HH:MM, Gulf Standard Time
- reason: a dash on a normal forward move; mandatory on a backward
  move, a block (blocker, blocker owner, next check date YYYY-MM-DD), a
  cancellation (change id) and a correction

## Open items
| Item | Owner | Due |
|------|-------|-----|
- Gaps: a task in progress with no row this week; Owner an agent id;
  Due YYYY-MM-DD; write "None" in one row if there are none

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `operations-manager` | Reads rework and cycle time | YYYY-MM-DD |
| `marketing-analyst` | Takes the rows into delivery metrics | YYYY-MM-DD |
```
