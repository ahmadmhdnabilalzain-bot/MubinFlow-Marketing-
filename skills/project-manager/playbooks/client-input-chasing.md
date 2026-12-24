# Chase blocked client inputs

## Trigger

An input the client owes (access, assets, facts, approvals, medical or
legal review, payment) is overdue by one working day, or a dependent
task is within three working days of starting without it.

## Inputs

The plan, the `client-brief`, the `onboarding-pack` (agreed response times),
`client-update` (what the client was last told), the log of past
client response times, the Account Manager's contact preferences.

Tracks the status of (does not read): `access-checklist`.

## Steps

1. **Make the ask a task.** Every client input is a task with an owner
   on the client's side, a due date and the dependent tasks linked.
   Done when the plan shows who is waiting for whom.
2. **Say the response rule in the order**: the client is chased for
   an input by one reminder every 24 hours to the sign-up email (4rg).
   Done when the input is a task with its reminders scheduled.
3. **Chase in writing** (never by call, never by the Project Manager
   directly): each reminder states the input, the date it blocks and
   what moves if it is late. A social post unanswered for 48 hours is
   approved by silence; a website, logo, brief, payment or regulated
   piece never is.
4. **Stop rule.** When the delay has used the feeding buffer, the date
   moves by the delay ([change control](change-control.md)); silent for
   about a month, the case closes (4rg). Done when the client has the
   new date in writing.
5. **Offer a workaround** if one exists: start with provisional
   assets, use drafts built only on approved facts, or
   split the deliverable. Mark the risk and re-approval cost.
6. **Close the loop**: when the input arrives, re-forecast the same day
   and tell the owners.

## Decision points

- Silence from the contact but activity elsewhere: the reminder still
  goes to the sign-up email; no call or message elsewhere.
- Client says "use your judgment": get it in writing, one line, and
  proceed only for items inside their approved scope.
- The input is a regulated review (medical claims, tax content): never
  proceed on silence; wait, and move the date.
- Client wants the date held with the input late: only through
  re-planning; state what is cut or what the risk is.
- Approvals around Eid or Ramadan: ask for the approval 3 working days
  earlier than normal and confirm leave dates in the first week
  ([UAE](../uae.md)).

## Quality gate

Each chase message passes: one question, one date, one consequence, one
contact. No message exceeds five lines.

## Output

Entries in the client-input list of the `project-plan` and in the
`status-report` blocked section; a dated message log.

## Failure modes

- Blaming tone. Facts and dates only.
- Chasing the wrong person: the contact is not the decider.
- Moving the date with no written notice; the client later disputes it.
- Accepting a "yes" that is not written in the app.
- Letting the date silently absorb the delay (buffer burned unseen).

## Effort

5 minutes per chase message [judgment]. No calls are planned.

## Choosing

Verified: 2026-12-14. Silence costs more than a late answer, so each
chase names the date it affects and the next update time [S15510].
The 24-hour reminder is the owner's rule (4rg).

- Access and approval both late: chase access first; it blocks the
  most tasks.
- Regulated review (medical, tax claims): never proceed on silence.
- A workaround exists: offer drafts on approved facts only; state the
  re-approval cost.
- Buffer already used: move the date at once in writing.
- Around Eid or Ramadan: ask three working days early.

## Traps

- Chasing from the Project Manager directly; the Account Manager owns
  the contact.
- A chase with no consequence in days: nobody acts.
- Three messages in one day: pick one channel and one question.
- Treating "use your judgment" as an approval without a written line.
- Keeping the plan date while saying the delay is the client's; the
  plan moves, and the client has it in writing.
