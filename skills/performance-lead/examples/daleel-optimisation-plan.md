# Example: optimisation-plan for Daleel Home Care (fictional)

Artifact `optimisation-plan`, week 3 of August (day 21 of 31),
version 1. Template: [optimisation-plan](../templates/optimisation-plan.md).

## 1. Header

- Client: Daleel Home Care. Week: days 15 to 21, UAE time. Calls from
  days 20 and 21 are excluded from booked-rate reads because the
  dispatcher's confirmation lags by one to two days.
- Verdict: **on track, with a capacity risk.** 389 booked jobs month
  to date; forecast 535 to 590 against the goal of 600.

## 2. Reconciled position

- Business-side (dispatcher sheet, confirmed jobs): 389 booked jobs
  month to date.
- Platform-claimed: 452 conversions. Over-claim ratio 452 / 389 =
  1.16. Cause: calls of any length and form fills count as
  conversions; some callers book through WhatsApp afterwards.
- Cost per booked job: AED 12,150 / 389 = AED 31.23. Target AED 38;
  ceiling AED 45.
- Pacing: planned AED 18,000 / 31 = AED 580.65 a day; to day 21 that
  is AED 12,194; actual AED 12,150; ratio 0.996. On plan.
- Run rate: 389 / 21 x 31 = 574 jobs.
- Forecast to day 31 after this week's changes: low 535, base 560,
  high 590. Driver: the technician diary.

## 3. Channel status

- **Abu Dhabi search (AED 450 a day):** amber. Cost per booked job
  AED 29 (well inside target), but the diary shows 94 per cent of
  technician hours booked for the next seven days. Marginal booked
  job cannot be served.
- **Al Ain search (AED 130 a day):** green. Cost per booked job AED
  41, diary 70 per cent booked; the Al Ain profile rating is 4.1
  from 73 reviews, which lowers call conversion.
- **Maps and Business Profile calls:** green; no media.
- **Search quality:** 14 per cent of clicks last week came from
  irrelevant queries such as jobs and salary terms.

## 4. Diagnoses

- Abu Dhabi: not a performance problem; it is a **sales-follow-up and
  capacity** limit (layer 6). More leads would not become jobs
  ([diagnosis](../playbooks/underperformance-diagnosis.md)).
- Al Ain: **offer and trust** (layer 4): fewer reviews and a slower
  quote. Evidence: lead-to-booked rate 36 per cent against 48 per
  cent in Abu Dhabi (46 per cent blended).
- Tracking: platform over-claim 1.16 is inside tolerance (20 per
  cent) but calls under 60 seconds are counted.

## 5. Decisions this week

1. **Cut Abu Dhabi search by 30 per cent for 10 days.** From AED 450
   to AED 315 a day (saves AED 135 a day, AED 1,350 over ten days).
   Why: marginal jobs cannot be served; tell the client a cut is
   good news. Owner: PPC specialist, today. Expected: about 27
   fewer booked jobs, about half of which the diary could not have
   served. Read: day 28. Reverse when the diary falls below
   80 per cent. Money returns to the reserve; the client is told.
2. **Count calls of 60 seconds or more and dispatcher-booked jobs.**
   Upload booked jobs from the sheet each morning so the bidder
   learns from real jobs
   ([lead quality loop](../playbooks/lead-quality-loop.md)).
   Owner: PPC specialist with Mariam; done day 24. Read: over-claim
   ratio below 1.10 by day 31. Reverse: none, it is hygiene.
3. **Add negatives for job-seeker and training terms.** Owner: PPC
   specialist, today. Expected: irrelevant clicks from 14 per cent
   to under 8; read day 28.

## 6. Not changing

- Al Ain budget: green, no edit; a reviews drive is under way.
- Bidding strategy: the new target CPA edit was made 5 days ago;
  held until day 28
  ([automation governance](../frameworks/automation-governance.md)).

## 7. Tests and lead quality

- Test running: Urdu and Arabic ad copy against English-only, read on
  day 28 with at least 40 booked jobs per arm.
- Median time from enquiry to dispatcher reply: 6 minutes in
  working hours; target under 5. Spam: 3 per cent of forms.

## 8. Risks and asks

- Risk: the summer peak continues; check the diary daily.
- Ask: Mariam to confirm the Al Ain diary by Thursday; Khalid to
  approve a review-request message to past customers.

## 9. Message for the Account Manager

"Daleel is on track for 535 to 590 booked jobs against 600 at about
AED 31 each. We are trimming Abu Dhabi spend for ten days because
technicians are 94 per cent booked, and we need the Al Ain diary and a
review message approved by Thursday."
