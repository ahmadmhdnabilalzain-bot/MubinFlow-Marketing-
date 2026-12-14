# Task state machine

## When to use it

Use whenever a task changes state, or an agent asks who may move it.
The machine is the contract between the Project Manager and every
other agent: a state means the same thing to all of them.

## States

1. **Queued**: ready, assigned, brief attached, inputs available.
2. **In progress**: the owner is working. Counts against WIP.
3. **In review**: output submitted, waiting on or in the signer's
   review. The clock for the review service level starts here.
4. **Signed off**: the signer passed it (or no sign-off is required
   and the gate passed). The output is final for its version.
5. **Delivered**: handed to the next step: the Account Manager, the
   client, the channel or the publishing queue, as the plan says.
6. **Blocked**: cannot move; a reason, a blocker owner and a date for
   the next check are mandatory. A blocked task keeps its previous
   state in the record and its WIP slot.

Closing states: **delivered** is the normal close; **cancelled** only
through [change control](../playbooks/change-control.md).

## Who may move a task

- Project Manager: backlog to queued (after the brief check); any
  state to blocked or from blocked, with a reason; to cancelled
  through change control; and anything to a corrected state when the
  record is wrong (with a note).
- Owner (the agent doing the work): queued to in progress; in
  progress to in review, by attaching the output; blocked on request.
- Signer (the accountable agent in `org/artifacts.json`): in review to
  signed off, or back to in progress with a written reason.
- Account Manager: signed off to delivered for client-facing work, and
  back to in progress if the client rejects it.
- No one moves another's task into in review or signed off. Only the
  signer signs.

Done when each state change has a timestamp, a mover and, for
backward moves, a reason.

## Entry and exit rules

- To queued: owner, due date, brief with definition of done, inputs
  linked, predecessors signed off.
- To in review: output attached, self-check against the brief done.
- To signed off: decision recorded as sign-off or decline note
  (for creative, the `review-decision`).
- To delivered: gate passed
  ([pre-delivery gate](../playbooks/pre-delivery-gate.md))
  and version recorded.
- Backward move: allowed only from in review to in progress, and from
  signed off to in progress if new facts arrive; count both as
  rework in [delivery metrics](delivery-metrics.md).

## Failure modes

- State without evidence: "in review" with no output attached. The
  Project Manager moves it back and alerts the owner.
- Zombie in progress: age beyond the 85th percentile with no update.
  Treat as blocked and ask.
- Review limbo: signer never decides. After two working days, alert;
  after three, escalate to the Operations Manager.
- Skipping: moving straight from in progress to delivered. Reject; a
  skipped signature is a defect in the plan.

## Worked mini-example

Copywriter attaches 12 captions to T21 and moves it to in review at
10:20. The Creative Director reads and moves it back to in progress
with the reason "three captions promise a result". The Copywriter
fixes them and resubmits. T21 counts one rework. Sign-off lands at
15:05 the next day, 1.2 working days after the first submission,
inside the one-day service level plus half a day [judgment]. The
Project Manager logs both timestamps.

## Choosing

Verified: 2026-12-14. Limiting items in progress keeps flow smooth
and predictable [S15506]; the states and movers are house rules
[judgment].

- Work waiting on a client: blocked, with a reason, owner and date;
  never left in progress.
- Work the signer returns: in progress with a written reason.
- A task no longer wanted: cancelled through change control, never
  deleted.
- Record wrong: the Project Manager corrects it, with a note.
- No sign-off required: the gate passed is the evidence; say so.

## Traps

- Moving another agent's task to in review.
- A blocked task that frees its WIP slot; it keeps it.
- Backward moves with no reason; the log becomes unreadable.
- Counting in review as "nearly done"; it ages.
- Two meanings of done in two packs.
