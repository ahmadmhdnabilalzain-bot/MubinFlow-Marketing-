# Incident review, problem records and the service catalogue

Verified: 2026-12-14

Read after an outage or a wrong send, when the same fault returns, or
when client requests arrive in every channel with no clock. Three
linked routines: a blameless review for the single event, a known-
error log for the repeating fault, and a catalogue with request
types so every item has a clock and an owner. Ladder of use: the
[incident response](../../playbooks/incident-response.md) playbook
runs the event; this file runs what comes after.

## 1 Blameless incident review

Rule: review every event that meets a trigger fixed beforehand. Google's
list is user-visible downtime beyond a threshold, any data loss, and
a person having to intervene (a rollback, a re-route) [S9410]. Agency
version: a client-visible error, a wrong or unapproved send, a leak
of client data, a missed deadline on a contract date, a spend error
over the cap.

A blameless review assumes everyone acted with good intent on the
information they had, and asks why the system gave incomplete or wrong
information [S9410]. Write it within 3 working days.

Template (one page):
1. Summary and impact: who, how long, how many items, cost.
2. Timeline from the logs, with times, not from memory.
3. Contributing causes: use [5 Whys or fishbone](rca.md).
4. What went well and where luck helped.
5. Actions: each with one owner, a date, and a check that proves it.
6. Detection: how we found out, and could a watch rule find it
   sooner ([watch rules](../../playbooks/watch-rules.md)).

Close the review only when the actions are done or scheduled in the
task system. An action list no one tracks is the commonest failure.

## 2 Error budget (an agreed allowance of failure)

For a measured promise, such as 95 percent of client posts live at
the booked time, the budget is the 5 percent that may miss. Use it
as a rule for change [S9411]:

- Budget left: ship changes, try new tools and agent versions.
- Budget spent in the four-week window: pause non-urgent changes
  and fix reliability until back inside the promise [S9411].
- One event using more than a set share (for example 20 percent) of
  the window's budget triggers a review [S9411, share set by us].

The 20 percent and the 95 percent are [judgment] starting points.
Set the promise from the [control chart](spc.md), not hope; a 99.9
percent promise that the system delivers at 94 is a lie.

## 3 Problem and known-error log

An incident is the event; a problem is its repeated cause; a
known error is a problem with a documented workaround.

Log fields: id, symptom (words a user would say), cause (if known),
workaround (steps), permanent fix and owner, status
(open, workaround, fixed), date last seen, linked incidents.

Routine:
- Weekly, 15 minutes: any incident with a cause already in the log
  gets linked; three links in a month promote it to a problem with
  an owner.
- Monthly: top three problems by count and hours; one gets a fix
  slot ([Pareto](rca.md)).
- Knowledge base: each workaround that works twice becomes a short
  article (title as the symptom, steps, expected result, date
  checked, owner). Articles older than 6 months are rechecked or
  removed [judgment].

## 4 Service catalogue and request handling

The catalogue lists what the agency does on request, in a form a
client or an agent can pick: request type, who may raise it, inputs
required, owner, target response and target completion, and any
approval or cost.

Request types for a retainer (starting set):
- standard change (new post copy, a banner resize): pre-agreed, fast
- information (a number, a file): response only
- access (add or remove a user, ad account): see
  [access management](../../frameworks/access-management.md)
- change to scope (a new channel): goes to a change order
  ([scope and change orders](../../playbooks/scope-and-change-orders.md))
- incident (live error): severity rules, always first

Clock rules: the clock starts when a complete request reaches the
named inbox (an incomplete one starts it when the missing item
arrives, with one prompt sent within one working day); it stops on
an agreed state; it pauses only while waiting on the client, with the
pause written in the ticket; working days follow the UAE week and
the client's contract ([UAE](../../uae.md)).

Queue: one intake queue per client, items typed on entry, order by
severity then age; WIP limits as in
[flow metrics](../../frameworks/flow-metrics.md).

## Traps

- A review that hunts the person: the next error is hidden.
- Reviews with 14 actions: pick 3 that remove the cause.
- A known-error log that is never read at the intake.
- A catalogue longer than 25 types; clients will not use it.
- Pausing the clock for internal waits.

## Choosing

Fits: blameless review after a triggered event; error budget when
a promise is measured and changes compete with reliability;
problem log when the same fault appears three times; catalogue when
requests are mixed and the clock disputes recur. Does not fit: a
review for every small slip (set the trigger; track small ones by
count); a budget with no measure behind it (measure first); a
catalogue for one-off projects (the plan and change order cover it).
Near alternative: a formal ITIL framework adoption. Why not: the
practices above carry the useful parts at the agency's size, and a
full framework needs a team to run it. Near alternative: ad hoc
chat threads for requests. Why not: no clock, no owner, no count.
