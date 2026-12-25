# Run the cadence

## Trigger

A new working day or week, or a `status-report` is due.

## Inputs

The tracker, the `project-plan`, last week's `status-report`, the risk
register, agent load, the cycle-time log, `optimisation-plan` (tasks
it creates), `content-calendar` (publish dates) and `client-update`
(what the client was last told).

## Daily check (about 15 minutes, 09:00 Gulf Standard Time)

Start from the hot list, the host's one page of open tasks across
your clients: blocked tasks first with their reason, then by due
date, then the client's status colour, then age. The host writes it;
you do not. Weekly planning starts from it too.

1. **Today's due list**: tasks due today and tomorrow with state.
   Done when each has an owner confirmation or an alert.
2. **Age scan**: items older than the 85th percentile for their
   class, and blocked items older than one day
   ([status and alerts](../frameworks/status-and-alerts.md)).
3. **Queue scan**: each signer's in-review count; alert over five.
4. **Client scan**: inputs due, approvals pending, messages unanswered.
5. **Digest**: send one 09:30 digest of alerts. Done when no red item
   lacks a named owner and next action.
6. **Write the `task-log`.** Add one row for every task state
   change since the last check, from the tracker events, using
   [the template](../templates/task-log.md). Done when every task
   that moved has a row with mover, time and reason.
7. **Update the dashboard** if a colour or forecast moved.

## Weekly planning (Monday, 45 minutes)

1. Close last week: items finished, carried over and why.
2. Recompute forecast date, buffer consumption and colour.
3. Load agents for the coming week; fix any over 90 per cent.
4. Review risks and change requests; re-score.
5. Commit the week: list of tasks per agent, signer slots, client
   items. Done when each agent has a confirmed list.
6. Write the `status-report` ([template](../templates/status-report.md)),
   then send it to the Account Manager and Operations Manager by
   12:00 Monday. For a client-facing version the Account Manager edits;
   you do not write to the client. Before it goes:
   1. Silence on a preview: a social or content preview unanswered 48
      hours counts as approved from that hour, goes out as it stands and
      is credited in earned value (ledger 4ry). Say the hour sent and the
      hour counted. A website, logo, brief, payment or regulated review
      never counts by silence.
   2. Use the rule written into the acceptance schedule as the board
      figure ([earned value](../frameworks/progress-and-earned-value.md)).
   3. Carry the full set: planned value, earned value, actual cost,
      schedule and cost variance, both indices, forecast at
      completion, estimate to complete and variance at completion.
      Colour by the forecast. Done when `scripts/earned-value.mjs`
      output matches the report.

## Friday close (15 minutes)

Record delivered items, move unfinished items with a note, check next
week's holidays, and queue the Monday briefs.

## Decision points

- A week with a holiday or Eid break: plan Thursday as the real
  deadline for the week, and brief the week before ([UAE](../uae.md)).
- Report cadence: weekly for 90-day packages; twice a week during a
  launch fortnight; daily one-line during an incident
  [judgment].
- Nothing changed: still send the short form (three lines); silence
  reads as a problem.
- Ramadan: shift the daily check to 09:30 and the digest to 10:00;
  hours are reduced by two a day for private sector staff, so book
  review slots early in the day [S1].

## Quality gate

Report numbers match the tracker; every red or amber has owner, cause
and next date; next three milestones and open decisions are shown.

## Hand-in check

- Is the board figure the rule agreed in the acceptance schedule?
- Is every unanswered preview past hour 48 credited, with
  its hours sent and counted? Is no regulated review credited by
  silence?
- Are all ten earned-value figures present, colours from the forecast?
- Does the report go to the Account Manager only, nothing to the
  owner or the client?

## Output

`status-report` ([template](../templates/status-report.md); worked
case in [Rimal report](../examples/rimal-status-report.md)) and the
`task-log` rows ([template](../templates/task-log.md)).

## Failure modes

- Report as a diary of activity. Replace with forecast, decisions,
  risks.
- Same amber for four weeks. After two weeks an amber is either red or
  not real: decide.
- Over-reporting: sending every minor alert. Use the digest.
- Data older than a day in the report.

Daily, read the open work with `artifact_read`, part `hot-list` (blocked
first, then due date, client risk, age). Cancel a task the client has
dropped with `task_update`, status `cancelled` and a reason; it leaves
the list and is never reopened.

## Effort

Daily 15 minutes; weekly 60 to 90 minutes including the report.
