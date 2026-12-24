# Control change

Read this first when a client says "can we go earlier", "a rival
launched", "move it forward", or asks for something the signed scope
does not name. The step that matters is step 4: options, each costed.

## Trigger

Anything that alters scope, a committed date, the budget, a priority,
a resource or an approved deliverable after the plan is signed off.

## Inputs

The signed `project-plan`, the change log, current forecast, the
request as a `work-request` or `request-routing` from the Account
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
4. **State the options, each costed.** Done when at least two
   options exist, each with days, AED, what it spends, and who carries
   the risk. A one-line trade-off is the summary of this table:
   "To add the Urdu ad set, either move the 18 March launch to 25 March,
   or drop the Al Ain review campaign, or add 12 hours for the
   Copywriter." For a request to launch earlier, cost these:
   - *Hold the date.* No change; the client's reason is unmet.
   - *Compress the chain*
     ([critical path and buffers](../frameworks/critical-path-and-buffers.md)):
     list the days to remove, the float available, and the buffer left
     after. State the rework risk as days. Parallelising and starting on
     an approved outline cost rework risk; approvals, platform review,
     permits and tracking tests cannot be shortened.
   - *Cut scope to fit:* name the deliverables that move after launch.
   - *Stage the launch:* organic or a first phase early, paid or the
     full set on the original date.
   - *Add capacity:* hours and AED, only where the task splits.
   Each option names the owner of its risk: the buffer spent by an
   early date is the requester's risk, written into the decision, not
   the team's. Done when the client's own reason for the date (a rival,
   an event) is stated and the options are measured against it.
5. **Get the decision.** Small: Project Manager. Normal: Operations
   Manager. Major: the Operations Manager (with the Managing Director for a
   commercial change) takes the safe road inside the signed terms, and the
   Account Manager says so in the next message; nothing is asked of the
   client. Done when the decider and time are recorded.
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
- Revisions: two rounds on a website or logo and one free round on each
  social piece (4qr), no further round. A new direction after the pick
  is refused: the pick is locked (4rk). Factual corrections are free and
  are not a round (4rl). A new piece comes only from what is left in the
  package or a new order. Work that spends starts only after payment.
- Urgent client request on the critical path: do it only with the
  trade-off agreed; urgency does not remove cost.
- "Small" changes that add up: three small changes to one deliverable
  in a week count as one normal change.
- Cancel work: record what was spent, keep the outputs, free the
  agents, update the budget.

## Who may instruct, which document wins, ambiguous requests

Published contract patterns share one shape: a change request says
what, the cost and the target date; an impact assessment follows with
the effect on service, charges, resources and the cost of not changing;
the supplier implements a change only once the buyer authorises it
[S36]. Use that shape in the agency's own terms [judgment]:

- **Who instructs.** Read the signed terms for the named person or
  role who may instruct a change, and the form (writing, signed or
  by email). A message from anyone else is a request to confirm, not an
  instruction. If the terms name no one, the Account Manager asks the
  client in writing who may, and holds work until answered.
- **Which document wins.** Read the order-of-precedence clause in the
  signed terms. With none, take this order [judgment]: a signed new order, the
  signed proposal or contract, the brief the client signed,
  minutes both sides accepted, a kick-off deck, then emails. A line
  such as "variants to be confirmed" is not a deliverable; it is a
  question for the Account Manager.
- **Classify the vague request.** Split it into readings, each with a
  count: inside the baseline (same pieces, different tone, inside the
  round cap), or new pieces (a new order). Ask the client which they
  mean, in writing, before work. Until answered, do neither.
- **Acknowledge, do not agree.** One line: "received, we will confirm
  scope and cost by Tuesday". This acknowledgement does not agree to
  scope or cost; nothing moves until the approver says yes in writing.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting. Contract wording is for the Managing Director
and counsel.

## Approval matrix

When one message carries several requests, do not answer it as one.
Work item by item:

1. For each item ask who may approve it by written scope, and until
   when. Done when each row names a person and a date.
2. An item outside that person's authority waits for the right
   approver, in writing; the other items go on.
3. Work the agency did wrongly is remade at the agency's cost.
4. A website or logo has two clear rounds, each social piece one free (5ba).
   No further round, nor a new direction after the pick (4qr, 4rk).
5. Answer in one reply that lists each item and its treatment.

Worked case: [Fujairah batch](
../library/worked-examples/fujairah-change-batch.md).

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
- Scope creep by courtesy: yes to everything; the package stretches.
- Change by chat message without a record.
- Re-planning only the schedule; the risk register stays stale.

## Effort

20 to 40 minutes per normal change; major changes may need a one-hour
re-plan with owners.

## Choosing

Pick the response to a change by what the client's reason needs
[judgment].

- **Inside one task, under half a day**: Accept and record. Why not the
  others: A new order costs more than the change.
- **Moves a date inside the buffer**: Normal change, Operations decides. Why
  not the others: Telling the client early alarms them for nothing.
- **Moves a committed date or spend**: Major: the safe road that keeps the
  signed terms, said in the next message. Why not the others: Absorbing it
  silently spends the buffer.
- **New direction on an approved asset**: Refused, the pick is locked. Why not
  the others: Free rework teaches the client the price is
  soft.

- Compress fits a client with an event date. It does not fit a client
  who only wants it sooner: ask for the reason first.
- Stage the launch fits a campaign that can start with organic and add
  paid later. It does not fit a regulated claim awaiting a permit.
- Decline only the one thing a rule forbids, and give the nearest
  workable option in the same reply (4gi).
- Trap: three small changes in a week. They count as one normal
  change.
