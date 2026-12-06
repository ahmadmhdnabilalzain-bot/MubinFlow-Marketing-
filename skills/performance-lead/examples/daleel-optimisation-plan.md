# Optimisation plan (`optimisation-plan`)

- Client: Daleel Home Care (fictional)
- Version: v3, 2026-08-21
- Author: `performance-lead`
- Status: draft
- Built from: `performance-report` v21, `lifecycle-report` v2,
  `paid-report` v3, `ranking-report` v2, `budget-allocation` v2

Template: [optimisation-plan](../templates/optimisation-plan.md).

## Week and verdict

- Week: 2026-08-15 to 2026-08-21, UAE time (day 21 of 31). Calls from
  days 20 and 21 are excluded from booked-rate reads because the
  dispatcher's confirmation lags by one to two days.
- Verdict: on track, with a capacity risk. 389 booked jobs month to
  date; forecast 535 to 590 against the goal of 600.

## Reconciled position

- Business-side result: 389 confirmed booked jobs month to date
  (dispatcher sheet) against a goal of 600.
- Platform-claimed against business-side: 452 conversions against 389
  jobs, a ratio of 1.16, inside the measurement pack's 1.3 tolerance.
  Cause: calls of any length and form fills count as conversions; some
  callers book through WhatsApp afterwards.
- Deflated return by channel: Not applicable: Daleel sells jobs, not
  online revenue; cost per booked job is the measure: AED 12,150 / 389
  = AED 31.23 against a target of AED 38 and a ceiling of AED 45.
- Month-end forecast: low 535, base 560, high 590 booked jobs. Driver:
  the technician diary.
- Pacing: planned AED 18,000 / 31 = AED 580.65 a day, AED 12,194 to
  day 21; actual AED 12,150; ratio 0.996. On plan. Run rate 389 / 21 x
  31 = 574 jobs.

## Channel status

- Abu Dhabi search: amber. AED 450 a day; cost per booked job AED 29,
  well inside target; diary 94 per cent booked for the next seven days,
  so the marginal job cannot be served; no learning (edited 5 days
  ago).
- Al Ain search: green. AED 130 a day; cost per booked job AED 41;
  diary 70 per cent booked; the profile rating of 4.1 from 73 reviews
  lowers call conversion.
- Maps and Business Profile calls: green. No media.
- Search quality: 14 per cent of clicks last week came from
  irrelevant queries such as job-seeker and training terms.

## Diagnoses

- Abu Dhabi: not a performance problem; a sales-follow-up and capacity
  limit (layer 6, follow-up). More leads would not become jobs
  ([diagnosis](../playbooks/underperformance-diagnosis.md)). Test:
  diary load against booked jobs.
- Al Ain: offer and trust (layer 4). Evidence: lead-to-booked rate
  36 per cent against 48 per cent in Abu Dhabi (46 per cent blended).
  Test: reviews and quote speed compared with Abu Dhabi.
- Tracking: the ratio of 1.16 is inside tolerance, but calls under 60
  seconds are counted; layer 1 clean-up, not a fault.

## Decisions this week

- Decision 1: cut Abu Dhabi search by 30 per cent for 10 days, from AED
  450 to AED 315 a day (AED 1,350 saved over ten days, returned to the
  reserve). Why: marginal jobs cannot be served (capacity, layer 6).
  Owner `ppc-specialist`, 2026-08-21. Expect about 27 fewer booked
  jobs, half of which the diary could not have served; read
  2026-08-28. Reverse when the diary falls under 80 per cent.
- Decision 2: count calls of 60 seconds or more and upload dispatcher-
  booked jobs each morning so the bidder learns from real jobs
  ([lead quality loop](../playbooks/lead-quality-loop.md)). Why:
  tracking hygiene (layer 1). Owner `ppc-specialist` with Mariam,
  2026-08-24. Read: platform ratio under 1.10 by 2026-08-31. Reversal:
  none, it is hygiene.
- Decision 3: add negatives for job-seeker and training terms. Why:
  14 per cent of clicks are irrelevant (layer 2, traffic). Owner
  `ppc-specialist`, 2026-08-21. Expect the share under 8 per cent; read
  2026-08-28. Reverse if booked jobs fall.

## Not changing

- Al Ain budget: green, no edit; a reviews drive is under way.
- Bidding strategy: the target CPA edit was made 5 days ago; held until
  2026-08-28 ([automation governance](../frameworks/automation-governance.md)).

## Tests and lead quality

- Tests running: Urdu and Arabic ad copy against English-only, metric
  lead-to-booked rate, read 2026-08-28 as directional only: at the
  measurement pack's house formula a six-point lift from 46 per cent
  needs about 1,086 leads per arm, and the account sees about 390 jobs
  a month.
- Lead quality: median reply from enquiry to dispatcher 6 minutes in
  working hours (target under 5); qualified (booked) rate 46 per cent;
  spam 3 per cent of forms; booked-job upload starts 2026-08-24.

## Actions by specialist

- `ppc-specialist`: cut Abu Dhabi search to AED 315 a day today; add
  negatives today; count calls of 60 seconds or more and upload booked
  jobs by 2026-08-24; report back 2026-08-28 with the diary read. Do
  not touch the target CPA edit. Depends on Mariam's daily sheet.
- `cro-specialist`: no change; report the copy test read on
  2026-08-28. Depends on the PPC split being held.
- `seo-specialist`: no change this week; hold the Abu Dhabi page edit
  until the paid cut is read.
- `crm-email-specialist`: draft the review-request message for Khalid
  to confirm; send nothing until he does.

## Message for the account manager

- "Daleel is on track for 535 to 590 booked jobs against 600 at about
  AED 31 each. We are trimming Abu Dhabi spend for ten days because
  technicians are 94 per cent booked. We need the Al Ain diary and a
  review message confirmed by Thursday."

## Open items

| Item | Owner | Due |
| --- | --- | --- |
| Confirm the Al Ain diary | Mariam | 2026-08-27 |
| Confirm a review-request message | Khalid | 2026-08-27 |
| Reverse the cut if the diary is under 80% | `ppc-specialist` | 2026-08-28 |
| Summer peak: check the diary daily | `performance-lead` | 2026-08-31 |

## Hand-off

| To | What they do next | By |
| --- | --- | --- |
| `seo-specialist` | Holds the page edit | 2026-08-22 |
| `ppc-specialist` | Actions in its block | 2026-08-24 |
| `cro-specialist` | Reads the copy test | 2026-08-28 |
| `crm-email-specialist` | Drafts the review message | 2026-08-24 |
| `account-manager` | Takes the message and asks to the client | 2026-08-22 |
| `project-manager` | Moves the target CPA review to 28 Aug | 2026-08-22 |
| `web-developer` | None this week | 2026-08-22 |
