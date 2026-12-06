# Paid media plan (`paid-media-plan`)

- Client: Sahaab Skin Clinic (fictional)
- Version: v1, 2026-12-06
- Author: `ppc-specialist`
- Status: signed off
- Built from: `budget-allocation` v1, `marketing-strategy` v1,
  `measurement-plan` v1, `keyword-map` v1, `research-dossier` v1,
  `access-checklist` v1
- Sign-off: `performance-lead`, 2026-12-08

## Objective and break-even
- Goal: from 55 to 95 new-patient consultations a month by 2027-06-30,
  at no more than AED 260 per booked consultation. Stage paid for: a
  booked consultation.
- Contribution: Not known: the clinic's cost per treatment; found by
  asking Faisal. Until then the 60% treatment margin stands in for the
  contribution margin (assumption from the measurement pack's method).
- Break-even: 72% of bookings attend and 48% of those buy a treatment,
  so cost per new patient at the cap is 260 / (0.72 x 0.48) = AED 752,
  the per-buyer basis used here. Twelve-month contribution per patient
  is 4,200 x 0.60 = AED 2,520, so AED 752 is 30% of it: the plan pays
  back over twelve months, not on the AED 650 first visit.
- Targets: AED 260 per booked consultation; AED 361 per attended
  visit (260 / 0.72). Target return: Not applicable: bookings, not
  online sales, are the result.
- Goal against budget: AED 25,000 at AED 260 buys 96 bookings a month,
  so the budget only just covers the goal. Verdict: tight; any miss
  against the forecast means the goal and budget disagree: escalate.

## Platform choice
- Google Search: demand that exists (laser hair removal, acne,
  pigmentation); 60% of budget (AED 15,000).
- Meta, Instagram first: women 24 to 45, Arabic and English, lead and
  chat campaigns; 35% (AED 8,750).
- Reserve for tests 5% (AED 1,250) [judgment].
- Left out: TikTok and LinkedIn (no audience fit at this budget);
  Performance Max (no product feed, tracking too thin).

## Structure
- `sah_dxb_lgn_goog_brand_always`: exact brand terms; AED 15 a day;
  Maximise conversions; English and Arabic; Dubai.
- `sah_dxb_lgn_goog_laser-hair_202701`: Search, separate English and
  Arabic campaigns; AED 220 a day each; Dubai; about 30 conversions a
  month each ([bidding](../frameworks/bidding.md)).
- `sah_dxb_lgn_goog_acne-pigment_202701`: as above; AED 180 a day.
- Injectables Search: held until the approval covers them.
- `sah_dxb_lgn_meta_laser-hair_202701`: Meta leads; two ad sets (Arabic,
  English) and one retargeting set; each sized to reach the learning
  volume or merged.

## Audiences
- Prospecting: Search by keyword; Meta broad, women 24 to 45 in Dubai,
  with Arabic and English as separate ad sets.
- Retargeting: site visitors and Instagram engagers, 30 days.
- Exclusions: booked patients and staff.
- Customer lists: Not applicable: no consented list exists; no lists or
  lookalikes for health categories on Google [S58].

## Creative and offer
- Offer: a doctor-led consultation, booked by phone or WhatsApp; no
  outcome promises and no price claim until Dr Reem signs it.
- Sizes: per the platform-specs pack for each Meta placement and Search
  asset; the designer takes them from there.
- Placements: Meta automatic; Search has none to choose.
- Claims needing client approval: every medical claim; Dr Reem approves
  each one in writing. Before-and-after images: none until approved and
  consented, per the [compliance pack](../../compliance/SKILL.md).

## Budget and pacing
- AED 25,000 a month; AED 5,770 a week; AED 820 a day.
- Seasonal shape: Ramadan about 8 February 2027 (estimate): move
  schedules to the evening and keep the daily cap; Eid about 9 or 10
  March; summer travel dip from June.
- Test reserve: 5%, AED 1,250.

## Forecast
- Low: 70 bookings a month at AED 357 each (30% worse conversion).
- Base: 95 bookings at AED 263. High: 120 bookings at AED 208.
- Assumes click-to-booking of 8% on Search and 3% on Meta [judgment].
  Months 1 and 2 are learning: 50 to 60 bookings. Base sits just over
  the cap, so the plan asks that the cap hold as an average.

## Tracking and attribution
- Today the site counts page views only. Before launch: booking-form
  event, call and WhatsApp click events, call tracking at 60 seconds,
  hashed enhanced conversions, Meta server events with shared event
  IDs, weekly import of booked and attended outcomes from Faisal's
  sheet. Owner: `marketing-analyst` with `web-developer`; test by
  2027-01-10.
- Attribution: Google data-driven, 30-day click; Meta 7-day click and
  1-day view; recorded in the build.

## Policy and approvals
- Healthcare advertising needs the regulator's approval before it
  runs; the brief shows no approval number. Nothing is built for
  release until Faisal supplies it and Dr Reem signs the claims.
- Google disallows some healthcare topics in the UAE, such as fertility
  and birth control [S56]; injectables copy is checked against
  the sector rules in the compliance pack.

## Guardrails
- Monthly cap AED 25,000; daily cap AED 820; per campaign: no more than
  AED 250 a day.
- Largest single change: budget 20%, bid or target 15%, once per
  learning period; above that, a person's release
  ([guardrails](../frameworks/guardrails.md)).

## Test plan
- 1. Arabic against English message on Search (`experiment-plan` to
  come from `cro-specialist`).
- 2. Doctor-led video against clinic-room video on Meta.
- 3. WhatsApp entry against a short form.

## Reporting rhythm
- Weekly note to the account manager; monthly `paid-report` by the
  fifth working day.

## Open items
| Item | Owner | Due |
| --- | --- | --- |
| Healthcare ad approval number; claims signed | Faisal | 2027-01-05 |
| Tracking live and tested | `marketing-analyst` | 2027-01-10 |
| WhatsApp reply under 5 minutes in hours | Faisal | 2027-01-10 |
| Clinic cost per treatment | Faisal | 2027-01-05 |

## Hand-off
| To | What they do next | By |
| --- | --- | --- |
| `graphic-designer` | Make Arabic and English creatives | 2027-01-08 |
| `copywriter` | Write ads from the offer and claims | 2027-01-08 |
| `marketing-analyst` | Build the tracking items | 2027-01-10 |
