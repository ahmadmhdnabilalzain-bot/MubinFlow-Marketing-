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
- Goal: 95 new-patient consultations a month; by 2027-06-30; stage:
  a booked consultation.
- Today: 55 booked consultations a month.
- Ceiling: AED 260 per booked consultation.
- Contribution: Not known: the clinic's cost per treatment; found by
  asking Faisal (operations manager). Until then the 60% treatment
  margin stands in for the contribution margin (assumption from the
  measurement pack's method).
- Break-even cost: AED 752 per new patient (a treatment buyer): 72% of
  bookings attend and 48% of those buy, so 260 / (0.72 x 0.48) = AED
  752 at the cap. This per-buyer basis is the one used.
- Break-even return: Not applicable: bookings, not online sales. The
  twelve-month contribution per patient is 4,200 x 0.60 = AED 2,520, so
  AED 752 is 30% of it: the plan pays back over twelve months, not on
  the AED 650 first visit.
- Target cost: AED 260 per booked consultation; AED 361 per attended
  visit (260 / 0.72); AED 752 per treatment buyer.
- Target return: Not applicable: no online sales to measure.
- Results needed: 95 booked consultations a month.
- Spend needed: AED 24,700 a month at AED 260 each.
- Verdict: tight. AED 25,000 buys 96 bookings at the cap; any miss
  against the forecast means the goal and budget disagree: escalate.

## Platform choice
- Google Search: role search; 60% of budget; AED 15,000 a month; demand
  that exists (laser hair removal, acne, pigmentation).
- Meta (Instagram first): role social; 30%; AED 7,500 a month; women
  24 to 45 in Dubai, Arabic and English, lead and chat campaigns.
- Left out: TikTok and LinkedIn (no audience fit at this budget);
  Performance Max (no product feed, tracking too thin).

## Options rejected
- TikTok: why not: audience fit unproved and no tested creative route
  at AED 25,000 a month [judgment]; source: platform choice above;
  reverse when Search cost per booking holds under AED 260 for 60 days
  and a test reserve exists; review 2027-03-31.
- LinkedIn: why not: the buyers are consumers booking a treatment, not
  roles at companies [judgment]; reverse when the clinic adds a
  corporate wellness offer; review 2027-03-31.
- Performance Max: why not: no product feed and tracking too thin, so
  the signal is weak; reverse when booked-consultation tracking has
  run clean for 60 days and bookings pass 30 a month per campaign;
  source: bidding framework; review 2027-02-28.

## Structure
- `sah_dxb_lgn_goog_brand_always`: objective leads; Maximise
  conversions; English and Arabic; Dubai; AED 15 a day; expected
  conversions 10 a month; learning volume: below it, accepted because
  the brand campaign protects the name.
- `sah_dxb_lgn_goog_laser-hair_202701`: leads; Maximise conversions;
  English; Dubai; AED 170 a day; 25 conversions a month;
  learning volume: close, so English and Arabic stay separate only
  while each reaches it.
- `sah_dxb_lgn_goog_laser-hair-ar_202701`: leads; Maximise
  conversions; Arabic; Dubai; AED 170 a day; 25 a month;
  learning volume: close, as above.
- `sah_dxb_lgn_goog_acne-pigment_202701`: leads; Maximise conversions;
  English and Arabic; Dubai; AED 138 a day; 15 a month;
  learning volume: below it, so the campaign merges with laser-hair
  if it is not reached by 2027-02-28.
- `sah_dxb_lgn_meta_laser-hair_202701`: leads; lowest cost; English and
  Arabic ad sets; Dubai; AED 247 a day; 20 a month; learning volume: below it
  ([bidding](../frameworks/bidding.md)), so the ad sets merge until it
  is met.
- Held back: injectables Search, until the regulator's approval covers
  injectables.

## Audiences
- Prospecting: Google Search by keyword, no audience size stated by the
  platform; Meta broad, women 24 to 45 in Dubai, size stated by Meta
  when the ad sets are built.
- Retargeting: Meta, site visitors and Instagram engagers, 30 days.
- Exclusions: booked patients and staff.
- Customer lists: Not applicable: no list with consent on record
  (0 addresses); no lists or lookalikes for health categories on Google
  [S58].

## Creative and offer
- Offer: a doctor-led consultation, no price claim until Dr Reem signs
  it.
- Call to action: book by phone or WhatsApp.
- Ad languages: English and Arabic on Google and Meta.
- Sizes: per the platform-specs pack for each Meta placement and Search
  asset; the designer takes them from there.
- Placements: Meta automatic; Search: Not applicable: none to choose.
- Claims needing client approval: every medical claim; Dr Reem approves
  each in writing. Before-and-after images: none until approved and
  consented, per the [compliance pack](../../compliance/SKILL.md).

## Budget and pacing
- Monthly AED 25,000; weekly AED 5,770; daily AED 820.
- Seasonal shape: Ramadan about 2027-02-08 to 2027-03-09 (estimate):
  move schedules to the evening, keep the daily cap; Eid al-Fitr about
  2027-03-09 or 2027-03-10: gifting-style offers not used; June summer
  travel dip: hold the cap, expect fewer bookings.
- Test reserve: 10%; AED 2,500 a month.

## Forecast
- Low: spend AED 25,000; clicks 2,800; results 70 bookings; AED 357 per
  booking; first return 1.31 (first-visit revenue over spend); long
  return 4.1 (twelve-month revenue over spend). Assumes 30% worse
  conversion.
- Base: spend AED 25,000; clicks 3,170; results 95 bookings; AED 263 per
  booking; first return 1.78; long return 5.5. Assumes the click cost
  and booking rate below.
- High: spend AED 25,000; clicks 3,600; results 120 bookings; AED 208
  per booking; first return 2.25; long return 7.0. Assumes 30% better
  conversion.
- Assumptions: average click cost AED 7.90 and a 3% click-to-booking
  rate [judgment]; months 1 and 2 are the learning period with 50 to 60
  bookings.
- Base against the cap: AED 263 is just over AED 260, so the plan asks
  that the cap hold as an average, with months 1 and 2 above it.

## Tracking and attribution
- Current state: the site counts page views only.
- Primary actions: Google and Meta: booked consultation (form, call of
  60 seconds or more, WhatsApp chat start); attended is imported.
- Items: booking-form event, `marketing-analyst`, 2027-01-10; call and
  WhatsApp click events, `web-developer`, 2027-01-10; call tracking at
  60 seconds, `marketing-analyst`, 2027-01-10; hashed enhanced
  conversions and Meta server events with shared event IDs,
  `web-developer`, 2027-01-10; weekly import of booked and attended
  outcomes from Faisal's sheet, `marketing-analyst`, 2027-01-10.
- Attribution: Google data-driven, 30-day click; Meta 7-day click and
  1-day view; recorded in the build.

## Policy and approvals
- Sector rules: healthcare advertising needs the regulator's approval
  before it runs; Google disallows fertility and birth-control topics in
  the UAE [S56]; injectables copy is checked against the sector
  rules in the compliance pack.
- Permit or approval needed: healthcare advertising approval; number
  Not known: Faisal supplies it; held by the clinic (Dr Reem).
- Stops: no approval number, or any claim Dr Reem has not signed.

## Guardrails
- Monthly cap AED 25,000; daily cap AED 820; per-campaign cap AED 250 a
  day.
- Largest single change: budget 20% and bid or target 15%, once per
  learning period each.
- Above them the performance lead signs the change off, the account
  manager prepares it and the client releases it
  ([guardrails](../frameworks/guardrails.md)).

## Test plan
- Arabic against English message on Search; `experiment-plan` Not known:
  `cro-specialist` writes it by 2027-01-15.
- Doctor-led video against clinic-room video on Meta; `experiment-plan`
  Not known: `cro-specialist` writes it by 2027-02-15.
- WhatsApp entry against a short form; `experiment-plan` Not known:
  `cro-specialist` writes it by 2027-03-15.

## Reporting rhythm
- Weekly note to `account-manager`, every Monday.
- Monthly `paid-report` to `account-manager`, by the fifth working day.

## Open items
| Item | Owner | Due |
| --- | --- | --- |
| Healthcare ad approval number | Faisal, operations manager | 2027-01-05 |
| Clinic cost per treatment | Faisal, operations manager | 2027-01-05 |
| Tracking live and tested | `marketing-analyst` | 2027-01-10 |
| WhatsApp reply under 5 minutes | Faisal, operations manager | 2027-01-10 |

## Hand-off
| To | What they do next | By |
| --- | --- | --- |
| `graphic-designer` | Make creatives in the chosen languages | 2027-01-08 |
| `copywriter` | Write ads from the offer and claims | 2027-01-08 |
| `marketing-analyst` | Build the tracking items | 2027-01-10 |
