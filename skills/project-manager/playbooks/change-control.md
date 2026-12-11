# Control change

## Trigger

Anything that alters scope, a committed date, the budget, a priority,
a resource or an approved deliverable after the plan is signed off.

## Inputs

The signed `project-plan`, the change log, current forecast, the
request as a `work-request` or `change-order` from the Account
Manager (or an internal request), `client-update` for what the client
was told.

## Steps

1. **Log the request** with id, who asked, why, date. Done when it is
   in the change log in the tracker.
2. **Classify it**:
   - Small: inside one task, under half a day, no date, cost or
     dependency effect. Accept and record.
   - Normal: changes a task, an owner or a date inside the buffer.
   - Major: moves a committed date, adds a deliverable, changes spend,
     or touches a regulated claim.
3. **Size the impact** the same day: tasks added, removed or reworked
   (days), the critical path, the buffer, agent load, cost, risks.
   Done when the impact is stated in days and AED.
4. **State the trade-off in one line**: "To add the Urdu ad set, either
   move the 18 March launch to 25 March, or drop the Al Ain review
   campaign, or add 12 hours for the Copywriter." Done when at least
   two options exist, each with a cost.
5. **Get the decision.** Small: Project Manager. Normal: Operations
   Manager. Major: the Account Manager takes it to the client, and the
   Operations Manager (with the Managing Director for commercial
   change). Done when the decider and time are recorded.
6. **Re-plan**: update tasks, dependencies, schedule, buffers and
   risks; issue a new major version of the plan. Done when the tracker
   and the document agree
   ([documentation standards](../frameworks/documentation-standards.md)).
7. **Tell everyone affected** with the new brief or date; owners
   confirm. Done when each owner has acknowledged.

## Decision points

- Change inside an approved asset after sign-off: new version and a
  re-run of the gate; for regulated content, a fresh filing task
  ([marketing dependency chains](../frameworks/marketing-dependency-chains.md)).
- Revisions: one minor revision per piece; one full rework for at most
  25 per cent of the pieces; more is a change order, priced. Work that
  spends starts only after payment.
- The third revision round on one asset: a change request, priced at
  about 30 to 50 per cent of the task time [judgment], unless the
  contract allows more rounds.
- Urgent client request on the critical path: do it only with the
  trade-off agreed; urgency does not remove cost.
- "Small" changes that add up: three small changes to one deliverable
  in a week count as one normal change.
- Cancel work: record what was spent, keep the outputs, free the
  agents, update the budget.

## Quality gate

No work starts on a Normal or Major change before the decision is
recorded. No trade-off is stated without a number.

## Output

Change log entry and a revised `project-plan` version with a "what
changed" line at the top. Worked case:
[Sahaab permit chain](../examples/sahaab-permit-chain.md).

## Failure modes

- Silent absorption: the agent adds the extra work and the plan does
  not change. The buffer disappears, then the date.
- Scope creep by courtesy: yes to everything; the retainer stretches.
- Change by chat message without a record.
- Re-planning only the schedule; the risk register stays stale.

## Effort

20 to 40 minutes per normal change; major changes may need a one-hour
re-plan with owners.
