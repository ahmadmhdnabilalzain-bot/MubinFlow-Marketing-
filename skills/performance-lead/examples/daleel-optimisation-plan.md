# Optimisation plan (`optimisation-plan`)

- Client: Daleel Home Care (fictional)
- Version: v3, 2026-08-21
- Author: `performance-lead`
- Status: draft
- Built from: `performance-report` v21, `lifecycle-report` v2,
  `paid-report` v3, `ranking-report` v2, `budget-allocation` v2

Template: [optimisation-plan](../templates/optimisation-plan.md).

## Week and verdict

- Week: 2026-08-15 to 2026-08-21, UAE time (day 21 of 31).
- Excluded days: 2026-08-20 and 2026-08-21, because the dispatcher's
  confirmation of booked jobs lags by one to two days.
- Verdict: on track; 389 booked jobs month to date, forecast 535 to 590
  against the goal of 600.
- Main risk: technician capacity in Abu Dhabi, not demand.

## Reconciled position

- Business-side result: this week 135 confirmed booked jobs (2026-08-15
  to 2026-08-21); last week 124 (2026-08-08 to 2026-08-14); month to
  date 389 (2026-08-01 to 2026-08-21); source: the dispatcher sheet;
  goal 600 for the month.
- Platform-claimed against business-side: 452 conversions against 389
  jobs, a ratio of 1.16, inside the measurement pack's 1.3 tolerance.
- Cause of the gap: calls of any length and form fills count as
  conversions.
- Deflated return: Not applicable: Daleel sells jobs, not online
  revenue; cost per booked job is the measure (AED 12,150 / 389 =
  AED 31.23 against a target of AED 38 and a ceiling of AED 45).
- Month-end forecast: low 535, base 560, high 590 booked jobs; run rate
  389 / 21 x 31 = 574. Driver: the technician diary.
- Pacing:
  - Abu Dhabi search: planned AED 9,450 to day 21, actual AED 9,430,
    ratio 1.00; no cause needed.
  - Al Ain search: planned AED 2,730, actual AED 2,720, ratio 1.00; no
    cause needed.
  - Maps and Business Profile calls: planned AED 0, actual AED 0, ratio
    1.00 (no media).

## Channel status

- Abu Dhabi search: amber. Spend AED 9,430; daily budget AED 450; cost
  per booked job AED 29; deflated return Not applicable: jobs are the
  measure; marginal return Not known: no step test yet, read by
  2026-08-28; learning state: not in learning; last edit 2026-08-16.
  Note: the diary is 94 per cent booked for the next seven days.
- Al Ain search: green. Spend AED 2,720; daily budget AED 130; cost per
  booked job AED 41; deflated return Not applicable: jobs are the
  measure; marginal return Not known: no step test yet, read by
  2026-08-28; learning state: not in learning; last edit 2026-08-02.
  Note: diary 70 per cent booked; the profile rating of 4.1 from 73
  reviews lowers call conversion.
- Maps and Business Profile calls: green. Spend AED 0; daily budget Not
  applicable: no media; cost per booked job Not applicable: no spend;
  deflated return Not applicable: jobs are the measure; marginal return
  Not applicable: no spend; learning state: not in learning; last edit
  Not applicable: no media. Note: calls arrive free of media.

## Diagnoses

- Abu Dhabi search: follow-up. Evidence: cost per job is inside target
  while the diary is 94 per cent booked, so more leads would not become
  jobs. Test: diary load against booked jobs
  ([diagnosis](../playbooks/underperformance-diagnosis.md)).
- Al Ain search: offer. Evidence: lead-to-booked rate 36 per cent
  against 48 per cent in Abu Dhabi (46 per cent blended). Test: reviews
  and quote speed compared with Abu Dhabi.
- Abu Dhabi search: traffic. Evidence: 14 per cent of last week's clicks
  came from job-seeker and training terms. Test: the search-terms
  report.
- Abu Dhabi search: tracking. Evidence: calls under 60 seconds are
  counted; the 1.16 ratio is inside tolerance, so a clean-up, not a
  fault, and the same count applies to Al Ain search. Test: the
  call-length report.

## Decisions this week

- Decision 1: cut Abu Dhabi search by 30 per cent for 10 days, from AED
  450 to AED 315 a day (AED 1,350 saved, returned to the reserve). Why:
  marginal jobs cannot be served (follow-up). Owner: `ppc-specialist`.
  Due: 2026-08-21. Metric: booked jobs a week and diary load; expect
  about 27 fewer booked jobs, half of which the diary could not have
  served. Read date: 2026-08-28. Reversal: when the diary falls under 80
  per cent.
- Decision 2: count calls of 60 seconds or more and upload
  dispatcher-booked jobs each morning
  ([lead quality loop](../playbooks/lead-quality-loop.md)). Why:
  tracking hygiene (tracking). Owner: `ppc-specialist`. Due: 2026-08-24.
  Metric: platform ratio under 1.10. Read date: 2026-08-31. Reversal:
  none, it is hygiene.
- Decision 3: add negatives for job-seeker and training terms. Why: 14
  per cent of clicks are irrelevant (traffic). Owner: `ppc-specialist`.
  Due: 2026-08-21. Metric: irrelevant share under 8 per cent. Read date:
  2026-08-28. Reversal: if booked jobs fall.

## Not changing

- Al Ain budget: green, no edit; a reviews drive is under way.
- Bidding strategy: the target CPA edit was made on 2026-08-16; held
  until 2026-08-28
  ([automation governance](../frameworks/automation-governance.md)).

## Boundaries this week

- Did alone: wrote the plan; logged the 2026-08-16 target edit; held
  the target CPA and the Al Ain budget (no change).
- Prepared for release: Decision 1, the Abu Dhabi cut inside the
  reserve; the `ppc-specialist` applies it once released.
- Will not do: stop the `ppc-specialist`'s campaign (the channel owner
  does it); raise spend above the envelope or speak to the client
  (the Account Manager does); promise a result.
- See [Acting alone](../SKILL.md#acting-alone).

## Tests and lead quality

- Tests running: Urdu and Arabic ad copy against English-only; metric
  lead-to-booked rate; status running; next read 2026-08-28, directional
  only: at the measurement pack's house formula a six-point lift from 46
  per cent needs about 1,086 leads per arm, and the account sees about
  390 jobs a month.
- Lead quality: median response 6 minutes in working hours; target 5
  minutes; qualified (booked) rate 46 per cent; spam 3 per cent of forms;
  booked-job upload starts 2026-08-24.

## Actions by specialist

- `ppc-specialist`:
  - Do this week: cut Abu Dhabi search to AED 315 a day on 2026-08-21;
    add negatives on 2026-08-21; count calls of 60 seconds or more and
    upload booked jobs by 2026-08-24.
  - Do not touch: the target CPA edit before 2026-08-28.
  - Report back: booked jobs and diary load, 2026-08-28, in the weekly
    paid report.
  - Dependencies: Mariam (dispatcher) keeps the daily booked-jobs sheet.
- `cro-specialist`:
  - Do this week: Nothing to report: no change.
  - Do not touch: the Urdu and Arabic copy test until it is read.
  - Report back: the copy test read, 2026-08-28, as a note.
  - Dependencies: the paid split must hold.
- `seo-specialist`:
  - Do this week: Nothing to report: no change.
  - Do not touch: the Abu Dhabi page edit until the paid cut is read.
  - Report back: Nothing to report.
  - Dependencies: Nothing to report.
- `crm-email-specialist`:
  - Do this week: draft the review-request message for Khalid (owner);
    the client sends it itself (we sell no messaging campaigns).
  - Do not touch: the customer list.
  - Report back: the draft, 2026-08-24, in the shared plan.
  - Dependencies: Khalid's confirmation.

## Message for the account manager

- Verdict: Daleel is on track for 535 to 590 booked jobs against 600 at
  about AED 31 each.
- Changing: we are trimming Abu Dhabi spend for ten days because
  technicians are 94 per cent booked.
- Need: the Al Ain diary and a review message confirmed by 2026-08-27.

## Open items

| Item | Owner | Due |
| --- | --- | --- |
| Confirm the Al Ain diary | Mariam (dispatcher) | 2026-08-27 |
| Confirm a review-request message | Khalid (owner) | 2026-08-27 |
| Reverse the cut if the diary is under 80% | `ppc-specialist` | 2026-08-28 |
| Check the diary daily through the peak | `performance-lead` | 2026-08-31 |

## Hand-off

| To | What they do next | By |
| --- | --- | --- |
| `seo-specialist` | Holds the page edit | 2026-08-22 |
| `ppc-specialist` | Actions in its block | 2026-08-24 |
| `cro-specialist` | Reads the copy test | 2026-08-28 |
| `crm-email-specialist` | Drafts the review message | 2026-08-24 |
| `account-manager` | Takes the message and asks to the client | 2026-08-22 |
| `project-manager` | Moves the target CPA review to 2026-08-28 | 2026-08-22 |
| `web-developer` | Nothing to report: no work this week | 2026-08-22 |
