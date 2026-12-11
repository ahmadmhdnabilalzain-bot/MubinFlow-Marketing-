# Confirm resources for a new client

**Trigger:** the onboarding stage reaches "operations-manager confirms
resources", or a client's scope changes (`change-order`).

**Order of work:** `client-brief`, `access-checklist`,
`onboarding-pack`, then `resource-confirmation`. The `project-plan`
comes later, after the roadmap, and is built from this confirmation.

**Inputs:** `proposal` (scope and price), `client-brief`,
`onboarding-pack`, `access-checklist`, `change-order` when scope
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
   passes 80 per cent, or each exception names a fix (freelancer,
   agent, later start) and an approver.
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
7. Margin check: cost to serve against the retainer, using the
   client's margin context if given. Done when the Managing Director
   has seen the number.
8. Issue the confirmation. Done when the project manager confirms it can
   schedule from it.

## Kick-off tasks, the operations side

The account manager runs the kick-off meeting and the client-onboarding
pack owns its agenda and script; operations supplies these tasks, all
done before the meeting. Done when each has an owner and a tick.

1. The client's project exists in the task tool with the required fields
   (client, type, artifact id) and the statuses in the SOP.
2. Time tracking has the client and task codes; the task id is
   mandatory.
3. Vault, seats and logins pass a login test; two admins named on every
   client asset (see [access management](../frameworks/access-management.md)).
4. The service-level sheet is signed and attached (see
   [client service levels](client-service-levels.md)); the escalation
   path has names and backups.
5. The change log and the scope line are open for the client (see
   [scope and change orders](scope-and-change-orders.md)); the hours sold
   are entered as the burn baseline.
6. Backups named for each workflow; SOPs for the client's recurring tasks
   exist or are scheduled.
7. First `ops-review` date and first review of hours-sold ratio set (day
   30).
8. The exit path exists from day one: the asset inventory starts now
   (see [client offboarding](client-offboarding.md)).

## Decision points

- Load over 80 per cent and no fix: recommend a later start or a
  smaller first phase; do not confirm.
- The client needs a tool that fails the data check: propose an
  alternative before the kickoff, not after.
- Onboarding hours exceed the proposal: tell the Managing Director
  before the start, since the price is the owner's to renegotiate.

## Failure modes

- Confirming from the proposal's hours alone: they leave out
  onboarding and rework. Use the measured ratio.
- Access requested late: it becomes the critical path. Start step 4
  first.

**Effort:** one to two hours.
