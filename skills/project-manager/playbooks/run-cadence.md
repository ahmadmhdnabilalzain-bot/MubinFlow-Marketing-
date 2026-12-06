# Run the cadence

## Trigger

A new working day or week, or a `status-report` is due.

## Inputs

The tracker, the `project-plan`, last week's `status-report`, the risk
register, agent load, the cycle-time log.

## Daily check (about 15 minutes, 09:00 Gulf Standard Time)

1. **Today's due list**: tasks due today and tomorrow with state.
   Done when each has an owner confirmation or an alert.
2. **Age scan**: items older than the 85th percentile for their
   class, and blocked items older than one day
   ([status and alerts](../frameworks/status-and-alerts.md)).
3. **Queue scan**: each signer's in-review count; alert over five.
4. **Client scan**: inputs due, approvals pending, messages unanswered.
5. **Digest**: send one 09:30 digest of alerts. Done when no red item
   lacks a named owner and next action.
6. **Update the dashboard** if a colour or forecast moved.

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
   you do not write to the client.

## Friday close (15 minutes)

Record delivered items, move unfinished items with a note, check next
week's holidays, and queue the Monday briefs.

## Decision points

- A week with a holiday or Eid break: plan Thursday as the real
  deadline for the week, and brief the week before ([UAE](../uae.md)).
- Report cadence: weekly for 90-day retainers; twice a week during a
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

## Output

`status-report` ([template](../templates/status-report.md); worked
case in [Rimal report](../examples/rimal-status-report.md)).

## Failure modes

- Report as a diary of activity. Replace with forecast, decisions,
  risks.
- Same amber for four weeks. After two weeks an amber is either red or
  not real: decide.
- Over-reporting: sending every minor alert. Use the digest.
- Data older than a day in the report.

## Effort

Daily 15 minutes; weekly 60 to 90 minutes including the report.
