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
2. **Agree the response time at kickoff**: 2 working days for
   approvals and information, 1 working day for access, written into
   the onboarding pack. Done when the Account Manager has confirmed
   it in the kickoff notes.
3. **Chase on a ladder** (all through the Account Manager, never
   directly from the Project Manager):
   - Day 0 due: nothing.
   - Day 1 late: short message, one question, the date needed, the
     consequence in one line.
   - Day 2 late: call or WhatsApp to the named contact; offer to take
     15 minutes on a call to get the answer.
   - Day 3 late: message the decision-maker (owner or senior
     contact) with the date impact in days.
   - Day 5 late: written notice that the plan date moves day for day.
4. **Stop rule.** When the delay has used the feeding buffer, or after
   five working days of silence, the date moves by the delay
   ([change control](change-control.md)). Done when the client has the
   new date in writing.
5. **Offer a workaround** if one exists: start with provisional
   assets, use drafts built only on approved facts, or
   split the deliverable. Mark the risk and re-approval cost.
6. **Close the loop**: when the input arrives, re-forecast the same day
   and tell the owners.

## Decision points

- Silence from the contact but activity elsewhere: use the other
  channel (phone, WhatsApp) before assuming no response; many UAE
  clients answer fastest by phone or messaging app [judgment].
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
- Accepting a "yes" in a meeting without a written record.
- Letting the date silently absorb the delay (buffer burned unseen).

## Effort

5 minutes per chase message; the call costs 15 minutes of the Account
Manager's time. Count that time in the plan for slow clients.

## Choosing

Verified: 2026-12-14. Silence costs more than a late answer, so each
chase names the date it affects and the next update time [S15510].
Ladder timings are house rules [judgment].

- Access (1 working day) vs approval (2): chase access first; it
  blocks the most tasks.
- Contact answers elsewhere: use their usual channel before step 3.
- Regulated review (medical, tax claims): never proceed on silence.
- A workaround exists: offer drafts on approved facts only; state the
  re-approval cost.
- Buffer already used: move the date at once in writing; do not wait
  for day 5.
- Around Eid or Ramadan: ask three working days early.

## Traps

- Chasing from the Project Manager directly; the Account Manager owns
  the contact.
- A chase with no consequence in days: nobody acts.
- Three messages in one day: pick one channel and one question.
- Treating "use your judgment" as an approval without a written line.
- Keeping the plan date while saying the delay is the client's; the
  plan moves, and the client has it in writing.
