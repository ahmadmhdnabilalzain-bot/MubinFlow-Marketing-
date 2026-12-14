# Playbook: take changes after sign-off

## Trigger

After the client approved a profile or kit item, a fact changes, the
client asks for the one included revision, or asks for more.

## Inputs

The signed data sheet and its version, the job record, the client's
message, the terms they accepted (one free revision of clear, workable
feedback; more is a change order).

## Steps

1. Classify the message: a change of fact (a new phone), a revision of
   design (move this, change that), or new scope (another item). Done
   when it has one label in the log.
2. Change of fact: the client approves the new value; the sheet becomes
   a new version; every item rebuilds from it; governed facts return to
   the confirm gate. Done when the new version and the evidence are on
   file. A fact changes in one place only.
3. Revision: ask the account manager to check that the feedback is
   specific and within the brief. "Make it pop" is not workable; "make
   the phone number larger, 9 pt" is. If vague, the account manager asks
   the client for particulars; no work starts on a guess. Done when the
   feedback is clear and listed as numbered points.
4. Apply the revision once, to all affected items, and note what moved.
   Done when each numbered point has a result against it.
5. Second revision or more: it is a change order, a second charge by
   the same path, estimated by the costing analyst. Done when the client
   has accepted the change order before work starts.
6. Printed items already ordered: warn that a change after a run
   costs a reprint at the client's expense; the printer's quote is the
   price. Done when the client has acknowledged it.
7. Re-run the proof, scan tests and the checklist on every changed item.
   Done when the pre-hand-off checklist passes again.
8. Record the new versions and the date in the hand-off note and tell
   the client what changed in plain words.

## Decision points

- Feedback contradicts the signed brief: say so and ask which they want;
  do not average them.
- Feedback arrives from someone who is not the named approver: ask the
  approver to confirm; the client decides who approves.
- A client wants a change in a file already at the printer: ask the
  client's authorised person to stop the run; we do not contact the
  printer.
- A governed fact the client now says is wrong: stop and ask for the
  document before any rebuild.

## Quality gate

Each change traces to a message and a version; no change without the
client's approval; the revision count is accurate.

## Output

The change log and the rebuilt items in `design-deliverable`.

## Failure modes

- Quietly fixing a "small" change that the client then expects free.
- An old file sent after a new version; archive superseded files with
  the version in the name.

## Effort

An hour per change of fact; half a day per revision round.

## Choosing

- New version of the sheet: a change of fact. Misfit: counting it as
  the free revision.
- One free revision for clear, workable feedback: a style change.
  Misfit: contradictory feedback, which goes back for a choice.
- Ask the client's authorised person to stop the run: a file already at
  the printer. Misfit: contacting the printer ourselves.
