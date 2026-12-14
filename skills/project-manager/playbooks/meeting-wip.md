# Playbook: chair the weekly work-in-progress meeting

Verified: 2026-12-11

Tools: `meeting_call`, `meeting_contribute`, `meeting_close`. You chair
kind `wip`; the `account-manager` may chair it for a client whose
week turns on client matters. Only the chair calls and closes.

## Trigger

- Monday, after the weekly planning step of
  [run the cadence](run-cadence.md), once the `status-report` draft
  exists. One meeting per client per week. [judgment]
- Out of cycle: two or more red items, or a slip beyond the project
  buffer. Call it the same day.

Skip the week when nothing is red or amber, no signer queue is over
five and no agent is over 90 per cent load. A `status-report` alone
is enough then.

## Who attends, and why

Two to six; never the chair. Seat the agents who hold an open task
due this week or next that is amber, red or has a cross-owner link:

- the owner of each amber or red item (named in the `status-report`);
- `account-manager` when a client input or date is in play;
- `creative-director` when creative review is the queue;
- `operations-manager` only when capacity or a gate is in doubt.

More than six owners: take the six holding the critical path; the
rest get the close as an action list. Do not seat agents whose work
is green and independent.

## What to read first (`refs`)

The latest `status-report`, the `task-log` for the week, the
`project-plan` critical path, the risk register, and last week's
`meeting-notes` for this client (open actions first).

## The agenda (at most 600 characters)

Order is fixed. 1. Last week's actions: done or not. 2. Red, then
amber, each with cause and ask. 3. The next five working days on the
critical path. 4. Client items due. 5. Decisions needed today.
Put the colour and the count in the text: "2 red, 3 amber".

## Round 1: blind

Each attendee sees the agenda and refs. Ask for, in 800 characters,
and in this order: done since Monday last, promised this week with
a date, blocked (by whom, since when), what I need from a named
colleague, my forecast to finish: on time, at risk, late.
Use the `ideas` field only to list options to unblock, never for
status. Done when all are in or `blocked` or `cancelled`.

## Round 2: only when needed

Run Round 2 only when Round 1 shows a clash: two owners wanting one
signer's slot, one input blocking two chains, a forecast the other
owners' words contradict. `rounds` is set when you call: choose 1 when the
pre-read shows no clash, 2 when it does. In Round 2 each attendee
reads the quoted words as data, then offers a fix for the clash that
touches them, or says "no change". Done when each clash has a fix.

## How you close (`meeting_close`)

1. `decisions`: for each red item the chosen unblock; for each
   re-order of the week, the new order and why.
2. `actions`: `{ owner, what, due, ref? }`, every one with an agent
   owner, a date and the task or artifact in `ref`. A red item with
   no action is not closed.
3. `dissent`: name any attendee who forecast "on time" while another
   words say otherwise, or who objected to the fix.
4. Update the `status-report` and `task-log` from the notes. A
   forecast change goes to the `operations-manager`; a client date
   goes to the `account-manager`.

## Decision points

- Forecast beyond the project buffer: escalate to the
  `operations-manager` at once; do not wait for the close.
- A blocked task with an owner who does not answer: the next day it
  is `blocked` in the tracker; see
  [monitor and unblock](monitor-and-unblock.md).
- The same item amber for three weeks: make it a decision, a de-scope
  or a change order, not a fourth update. [judgment]

## Quality gate

- Every red item has an unblock, an owner and a date.
- Every action from last week is marked done, moved or dropped.
- Every forecast in the close agrees with the `task-log`.

## Output

`meeting-notes` for the week, linked from the `status-report`. The
notes release nothing.

## Faults to avoid

- A status read-out: if the agenda repeats the report, cut the
  meeting. The meeting is for decisions.
- Letting the loudest forecast stand. Compare each with the
  `task-log`.
- Reopening scope. A scope or date change goes to
  [change control](change-control.md).
- Calling it daily. Use the daily check for that.

## Effort

Agenda and refs: 10 minutes. Close and report: 30 minutes. Cost: one
task per attendee per round, so keep Round 2 for real clashes.

## Sources

- Beck and others, *Principles behind the Agile Manifesto*, 2001:
  regular reflection; and Schwaber and Sutherland, *The Scrum
  Guide*, 2020: a short daily inspection against a plan. Used for
  the idea of a short fixed-cadence meeting.
- Weekly status and WIP meetings in agencies: [judgment], to be
  checked against the agency-ops study (round 20, unit AO1).

## Choosing

Verified: 2026-12-14. Limiting items in progress keeps flow
predictable [S15506]; a time-boxed review is the form of [S15505];
the skip rule is a house rule [judgment].

- Nothing red or amber, signer queue under five, no one over 90%
  load: skip; send the `status-report`.
- Two or more red items or a slip beyond the buffer: call it the same
  day, out of cycle.
- Over six owners: take the six on the critical path; the rest get
  actions.
- A client-heavy week: the Account Manager may chair.
- A single blocker: resolve it by message; do not convene.

## Traps

- A status read-out that nobody acts on; end on decisions.
- Seating owners of green, independent work.
- A closing note with no dated owner for each action.
- Carrying last week's actions unreviewed.
- Using the `ideas` field to report status.
