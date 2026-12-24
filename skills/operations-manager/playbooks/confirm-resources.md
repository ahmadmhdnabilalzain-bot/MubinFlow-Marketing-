# Confirm resources for a new client

**Trigger:** the onboarding stage reaches "operations-manager confirms
resources", or a client's scope changes (`request-routing`).

**Order of work:** `client-brief`, `access-checklist`,
`onboarding-pack`, then `resource-confirmation`. The `project-plan`
comes later, after the roadmap, and is built from this confirmation.

**Inputs:** `proposal` (scope and price), `client-brief`,
`onboarding-pack`, `access-checklist`, `request-routing` when scope
changes, capacity table, tool inventory.

**Output:** `resource-confirmation`
([template](../templates/resource-confirmation.md);
[example](../examples/resource-confirmation-sahaab.md)) to the project
manager, account manager and Managing Director. No sign-off step: the
Operations Manager confirms; the project manager schedules from it.

## Steps

1. Convert the scope into hours by role for months 1 to 3, with the
   onboarding peak and the overrun ratio (see
   [capacity planning](capacity-planning.md)). Done when each role has
   hours per week.
2. Load against availability. Done when no person, agent or releaser
   passes 80 per cent, or each exception names a fix (more agent
   runs, later start) and an approver.
   One carve-out, stated here only: a residual red over 80 per cent
   that no fix removes may stand only if the Managing Director
   accepts it in writing, with the person, the weeks and the load
   named; otherwise do not confirm (see decision points).
3. Tool seats and licences: list tools the client needs (project,
   reporting, creative, ad accounts); check the inventory for seats;
   cost the gap. Done when each tool is owned, seated or requested
   through [tool governance](tool-governance.md).
4. Access: confirm the `access-checklist` items for each role, with
   least privilege and a second admin on every client asset (see
   [access management](../frameworks/access-management.md)). Done
   when each item has an owner and a date.
5. Data and compliance fit: personal data the client brings, tool
   data terms, sector limits (see uae.md). Done when risky tools are
   excluded or approved.
6. Start date: the earliest date at which steps 1 to 5 are all true,
   plus the client's own approval time. Done when it is a date, not
   "as soon as possible".
7. Margin check: cost to serve against the package, using the
   client's margin context if given. Done when the Managing Director
   has seen the number.
8. Issue the confirmation. Done when the project manager confirms it can
   schedule from it.

## Kick-off tasks, the operations side

The kick-off is a written note to the client (no meeting or call), sent
by the account manager from the client-onboarding pack; operations
supplies these tasks, all done before it is sent. Done when each has an
owner and a tick.

1. The client's project exists in the task tool with the required fields
   (client, type, artifact id) and the statuses in the SOP.
2. Time tracking has the client and task codes; the task id is
   mandatory.
3. The client's portal login works, and the accounts we act on are
   connected with the Connect button. No client password is asked for,
   taken or stored (see
   [access management](../frameworks/access-management.md)).
4. The service-level sheet is signed and attached (see
   [client service levels](client-service-levels.md)); the escalation
   path has names and backups.
5. The change log and the scope line are open for the client (see
   [scope and new orders](scope-and-new-orders.md)); the hours sold
   are entered as the burn baseline.
6. Backups named for each workflow; SOPs for the client's recurring tasks
   exist or are scheduled.
7. First `ops-review` date and first review of hours-sold ratio set (day
   30).
8. The exit path exists from day one: the asset inventory starts now
   (see [client offboarding](client-offboarding.md)).

## A launch ask on a holiday, and a conditional yes

A client brief can ask for a go-live at a fixed hour on the first day of
Eid. Operations applies the rule and does not argue the date with the
client.

1. **Treat the date as a forecast.** Eid is fixed by moon sighting and
   announced only days before; the working dates are forecasts until the
   authority announces them (see [uae.md](../uae.md)). Write "forecast"
   next to every date that depends on it.
2. **Apply the rule.** No launch and no client approval on the first day
   of Eid, and one working day of float around it [judgment]. Move the
   go-live to the last working day before the holiday (for a forecast
   first day of Wednesday 10 March 2027, Tuesday 9 March, 08:00), leave
   Monday 8 March as the float day, and freeze the final release the
   Friday before. If the offer must be live on the day itself, the
   release is scheduled in advance on the previous working day, with the
   client's authorised user releasing it then; nothing is edited on the
   holiday.
3. **Give the account manager the wording**, not the client: the date,
   why, what stays unchanged (the offer, the copy), and the forecast
   caveat. The account manager gives the client the answer.
4. **Confirm as a conditional yes** when the load fails only in part.
   Each condition has an owner and a date, as below.

| Condition | Owner | By |
|---|---|---|
| More agent runs (about 15 h of drafts) | operations-manager | before work |
| Deputy approver for the leave week | account manager | before signing |
| Review windows held in the client's own hours | account manager | day 1 |
| Eid go-live one working day earlier | account manager | at presenting |

A confirmation with open conditions says "yes, if" in its first line,
never a plain yes. Start only when every condition is closed or accepted
by the Managing Director in writing.

## Decision points

- Load over 80 per cent and no fix: recommend a later start or a
  smaller first phase; do not confirm, unless the carve-out in step 2
  applies (the Managing Director's written acceptance).
- The client needs a tool that fails the data check: propose an
  alternative before the kickoff, not after.
- Onboarding hours exceed the proposal: tell the Managing Director
  before the start. The price is the set price (4qy) and is not
  renegotiated; the Managing Director settles whether to take the client.

## Failure modes

- Confirming from the proposal's hours alone: they leave out
  onboarding and rework. Use the measured ratio.
- Access requested late: it becomes the critical path. Start step 4
  first.

**Effort:** one to two hours.

## Choosing

Verified: 2026-12-14. Load is capped to keep flow predictable
[S15514]; the 80% line and the start-date rule are house rules
[judgment].

- Load fits under 80%: confirm; the start date is the earliest date
  when steps 1 to 5 are true plus the client's approval time.
- One role over 80% for under three weeks: more agent runs or a later
  start; name the fix and the approver.
- A residual red nothing removes: the Managing Director accepts it in
  writing with the person, weeks and load; otherwise do not confirm.
- Scope grew by new order: re-run steps 1 to 3 before the new date.
- A tool seat missing: request it through tool governance; the start
  date waits for it.
- Client brings personal data: check the tool's data terms first.

## Traps

- Confirming from the proposal's hours, not the onboarding peak.
- Counting an agent as free capacity; its reviewer is the limit.
- A start date that ignores the client's own approval time.
- One admin on a client asset; name a second.
- Confirming and telling no one; the project manager schedules from it.
