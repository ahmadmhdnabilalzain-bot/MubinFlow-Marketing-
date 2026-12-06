# Paid media plan (`paid-media-plan`)

- Client: Sahaab Skin Clinic (fictional)
- Version: v1, 2026-12-06
- Author: `ppc-specialist`
- Status: signed off
- Built from: `budget-allocation` v1, `marketing-strategy` v1,
  `measurement-plan` v1, `keyword-map` v1
- Sign-off: `performance-lead`, 2026-12-08

Period: January to June 2027.

## 1. Objective and break-even

- Goal: from 55 to 95 new-patient consultations a month within six
  months, at no more than AED 260 per booked consultation.
- Value: first visit AED 650; twelve-month patient value AED 4,200.
  Gross margin 60% on treatments; 72% of booked consultations attend;
  48% of those buy a treatment.
- Cost per new patient (treatment buyer), the per-buyer basis used for
  this plan: 260 / (0.72 x 0.48) = AED 752. Twelve-month contribution
  per patient is AED 2,520 (4,200 x 0.60; the treatment margin is
  used as contribution, an assumption from the measurement pack's
  method). AED 752 is 30% of it: the plan pays back over twelve
  months, not on the AED 650 first visit. Say so to the client.
- Budget check: AED 25,000 at AED 260 buys 96 bookings a month at the
  cap, so the budget only just covers the goal. Any miss against the
  forecast below means the goal and budget disagree: escalate.

## 2. Platforms and roles

- Google Search: demand that exists (laser hair removal, acne,
  pigmentation). 60% of budget (AED 15,000).
- Meta (Instagram first): women 24 to 45, Arabic and English; lead and
  chat campaigns. 35% (AED 8,750).
- Reserve for tests 5% (AED 1,250) [judgment].
- Left out: TikTok and LinkedIn (no audience fit at this budget);
  Performance Max (no product feed, tracking too thin).

## 3. Policy gate (blocks launch)

- Healthcare advertising needs the regulator's approval before it runs;
  the brief shows no approval number. No ad is built until Faisal
  supplies it and Dr Reem signs the claims.
- Before-and-after images: none until approved and consented, per the
  [compliance pack](../../compliance/SKILL.md). No outcome promises;
  no "best" or "only". Google disallows some healthcare topics in the UAE
  (fertility, birth control) [S56]; injectables copy is checked
  against sector rules.
- No customer lists or lookalikes for sensitive health categories on
  Google [S58]; Meta lists are used only with consent on record.

## 4. Structure

- Search: Brand (exact, AED 15 a day); Laser (Arabic and English
  separate); Acne and pigmentation (Arabic and English separate);
  Injectables held until the approval covers them.
- Meta: one prospecting campaign, two ad sets (Arabic, English), one
  retargeting set (site and Instagram engagers, 30 days). Each ad set
  needs budget for 50 events a week or the sets merge
  ([bidding](../frameworks/bidding.md)).

## 5. Tracking (blocks launch)

- Today the site counts page views only. Before launch: booking-form
  event, click-to-call and WhatsApp click events, call tracking with a
  60-second threshold, hashed enhanced conversions, Meta server events
  with shared event IDs, weekly import of booked and attended outcomes
  from Faisal's sheet. Owner: marketing analyst with web developer.
  Test by 2027-01-10.
- Attribution: Google data-driven, 30-day click; Meta 7-day click,
  1-day view; recorded in the build.

## 6. Forecast (monthly, from month 3, AED)

- Low: 70 bookings at AED 357 per booking (30% worse conversion).
- Base: 95 bookings at AED 263.
- High: 120 bookings at AED 208 (30% better).
- Assumes click-to-booking conversion of 8% on Search and 3% on Meta
  [judgment]. Months 1 and 2 are learning: expect 50 to 60 bookings.
- Base sits just over the cap, so the plan asks that the cap hold as an
  average, with months 1 and 2 above it.

## 7. Guardrails

- Monthly cap AED 25,000; daily cap AED 820; change steps 20% budget and
  15% target once per learning period
  ([guardrails](../frameworks/guardrails.md)).
- Pause on any disapproval of a clinical claim; report within a day.

## 8. Test queue

1. Arabic against English message on Search (separate campaigns).
2. Doctor-led video against clinic-room video on Meta.
3. WhatsApp entry against short form.


## Open items

| Item | Owner | Due |
| --- | --- | --- |
| Healthcare ad approval number; Dr Reem signs claims | Faisal | 2027-01-05 |
| Booking, call and WhatsApp tracking live | `marketing-analyst` | 2027-01-10 |
| WhatsApp reply under 5 minutes in hours | Faisal | 2027-01-10 |
| Ramadan about 8 Feb (estimate): evening schedule | PPC | 2027-01-25 |

## Hand-off

| To | What they do next | By |
| --- | --- | --- |
| `performance-lead` | Prepare the plan for release to the client | 2026-12-09 |
| `graphic-designer` | Brief Arabic and English creatives | 2026-12-12 |
