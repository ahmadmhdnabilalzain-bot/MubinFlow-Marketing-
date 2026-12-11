# Playbook: run the one revision

## Trigger

The client replies to the routes with notes. One revision is included
(`LEDGER.md` 4ea).

## Inputs

The client's notes, `logo-routes`, `logo-brief`, the revision rules
framework.

## Steps

1. Log the notes verbatim with the date and sender. Done when the log
   holds the original text.
2. Check the sender is the named approver. Notes from others go back
   through the approver. Done when one voice is confirmed.
3. Judge each note against the revision rules: specific, workable,
   inside the brief, not contradicting an earlier decision. Done when
   every note is marked accepted, question or out of scope.
4. Ask one consolidated question for any note that is vague. Done
   when the question is sent through the Account Manager and answered
   or marked `asked, no answer`.
5. Apply the accepted notes to the chosen route only, once. Re-run
   the size test sheet and the Arabic wording check on what changed.
   Done when the revised sheet passes both.
6. Show the revised route with a list of what changed, note by note,
   and what was not applied and why. Done when the client has both.
7. Mark the revision used in the job record. Further changes are a
   change order, priced by the Costing Analyst and paid in advance.
   Done when the record shows the revision used.

## Decision points

- A note changes the brief (new name, new sector): send it back as a
  change of brief; the price is quoted again.
- A note contradicts an earlier one: quote the earlier note and ask
  which stands.
- A note says "make it pop" or "something more modern": it is not
  workable; ask what to change, with two readings offered.
- The client wants to swap to the other route: allowed once instead
  of refinement, if the notes are clear; the revision is then used.

## Quality gate

Notes logged; approver confirmed; each note classified; changes
listed; test sheet and Arabic check re-run; revision marked used.

## Output

Revised `logo-routes` entry and the change list.

## Failure modes

- Silent extra rounds: each costs real calls and breaks the terms.
- Applying a note that breaks the 24 px test: refuse it and show why.
- Treating a refusal as a dead end: offer the change order route.

## Effort

Half a day.
