# Schedule, critical path, float and post time

Verified: 2026-12-14. T11, T13. The method is the standard network
method of project management; durations below are for the agent to
fill from quotes. [judgment] Dates of delivery are back-planned by
`scripts/trigger-date.mjs` and `../../frameworks/durations-and-versions.md`.

## When to use, and when not

Use for any film with a shoot, several vendors or a hard delivery
date. Not for a one-person edit of a day: use
`../../playbooks/compress-the-chain.md`.

## Method

1. **List tasks.** From brief to delivery, one line each: treatment,
   approval, casting, permits, recce, shoot, offload, offline, notes,
   grade, mix, versions, QC, delivery.
2. **Duration.** From a quote or from `scripts/qc-minutes.mjs` for QC.
   Add a range (best, likely, worst) for each external task.
3. **Dependencies.** For each task write what must finish first.
4. **Forward pass.** Earliest start and finish of each task.
5. **Backward pass** from the delivery date: latest start and finish.
6. **Float.** Latest start minus earliest start. Zero float is the
   critical path; a delay there is a delay of delivery.
7. **Level.** Where one person is needed by two tasks on the same
   day, move the one with float.

## Rules: rule, start, depart, trap

1. **Float rule.** Keep a buffer of one working day for every five
   on the critical path. Start: put it before the last external
   approval, not at the end. Depart: more for a permit or a client who
   answers slowly; less for generated work with a fixed attempt
   budget. Trap: spending the float early on a small delay.
2. **Approval rule.** Each client approval is a task with an owner and
   a date. Late approval moves the date by its lateness; say so in
   writing at the first sign.
3. **Permit rule.** A permit task has a fallback date; see
   `drone-and-permit-lead-times.md`.
4. **Post time rule.** For each post stage, write the person-days and
   the elapsed days apart: a render, a transfer and a client review
   take elapsed time with no person working.
5. **Lock rule.** A picture lock date is set before the grade and
   the mix start; a change after lock re-opens both and is priced.
6. **Ramadan and holiday rule.** Working hours and holidays move
   tasks; see `../../uae.md`.

## Post time model

Per stage, ask the owner for: hands-on days, elapsed days, review
rounds, and the next stage's earliest start. Typical stages: offline
edit, client review, picture lock, grade, mix, subtitles, versions,
QC, delivery. Lengths come from the vendors' quotes, not from this
file.

## Choosing

- **Network with float** fits a shoot film with permits and several
  desks. It does not fit a same-day social piece.
- **Calendar list** fits a job with five or fewer tasks. It does not
  fit a job where one late task moves three others.
- **Backward plan from the date** fits a fixed release. It does not fit
  an open date, where forward plan and a range are honest.
- **Resource levelling** fits a small team. It does not fit a house
  with spare crew; there, add a person.

## Worked example (invented)

Rimal Roastery's launch is on a fixed date. Backward from it: QC,
versions, mix, grade, lock, offline, offload, shoot, permit, casting.
The permit has three working days of float and the recce has none; the
producer moves the recce first and keeps the float for the permit.

## Run here

`scripts/trigger-date.mjs` and `scripts/qc-minutes.mjs` are
existing; their tests were run in the pack's checks.
