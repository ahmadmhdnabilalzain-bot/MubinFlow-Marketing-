# Measurement plan (`measurement-plan`)

- Client: Sahaab Skin Clinic (fictional)
- Version: v2, 2027-01-05
- Author: `marketing-analyst`
- Status: in review
- Built from: `client-brief` v1, `access-checklist` v1,
  `marketing-strategy` v1, `budget-allocation` v1
- Sign-off: `account-manager`, pending

Currency AED. Time zone Gulf Standard Time (UTC+4). Week starts Monday.
Reporting from the day media goes live. v1 (baseline: page views only,
no booking source) went to the Account Manager before the strategy.

## 1. Baseline and tracking audit (v1 result)
Baseline: 55 new-patient consultations a month. Tracking counts page
views only; no booking has a recorded source. The audit found no
conversion event on the site and no call tracking.

## 2. Decisions
Goal: from 55 to 95 new-patient consultations a month within six
months at no more than AED 260 per booked consultation; media AED
25,000 a month. Decisions: (1) scale or cut each channel weekly; (2)
move budget between Meta and Google; (3) judge landing page changes;
(4) decide on a reminder flow for no-shows.

## 3. KPI map
KPIs come from `marketing-strategy` v1; definitions are in the shared
measurement pack (KPI files). Mapping:
- Booked new-patient consultations (outcome, target 95 a month):
  event `booking_confirmed` from the clinic's booking log.
- Cost per booked consultation (red above AED 260): platform spend
  over `booking_confirmed`.
- Leads (driver): `generate_lead`, `click_whatsapp`, `click_to_call`.
- Show rate (driver): 72% of booked consultations attend (fixture
  figure); attendance recorded in the booking log.
- Click-through, landing page conversion (diagnostics): ad platforms
  and GA4.

## 4. Events
| event | source | key event | value |
|---|---|---|---|
| generate_lead | web form | yes | 0 |
| click_whatsapp | web | yes | 0 |
| click_to_call | web | yes | 0 |
| booking_confirmed | booking log, Measurement Protocol | yes | 650 |

`booking_confirmed` carries AED 650, the average first-visit value,
until the clinic shares real values. Phone and WhatsApp bookings are
captured with call-tracking numbers per channel, a WhatsApp message
prefilled with a source code (SK-IG, SK-GA), and Faisal's booking log
with a source column. Web events probably capture 40 to 60% of
bookings `[judgment]`; four weeks of the log give the true ratio.

## 5. UTM rules
Lower case; medium `paid-social`, `cpc`, `email`; campaign names follow
the shared pattern, for example `sah_dxb_lgn_meta_laser-hair_202701`.
The register sits in the plan sheet; nobody tags by hand.

## 6. Data sources and joins
Meta and Google spend through scheduled pulls into one sheet; GA4
through the Data API; the booking log by weekly export. Join on date
and campaign key. AED throughout; accounts set to Dubai time.

## 7. Attribution stance
Outcome question: the booking log. Channel question: GA4 first touch
plus source codes. Campaign question: platform data calibrated by the
log ratio. Tolerances: the measurement pack's data-quality checklist.

## 8. Consent, privacy and retention
Banner with granular choices; consent mode on every page; modelling not
expected at this volume. Retention 14 months. No patient detail in any
report. Advertising content goes through the clinic's medical review and
the regulator's process outside this plan.

## 9. Reporting rhythm
Weekly `performance-report` on Monday; monthly `client-report` on day
4; alerts for spend over 120% of daily plan and zero booking events in
24 hours.

## 10. Build list
Events (`web-developer`, week 1), call tracking (Faisal, week 1),
booking log columns (Faisal, week 1), test orders and a debug-view
check (Analyst, week 2).

## Open items
| Item | Owner | Due |
|---|---|---|
| Walk-ins from word of mouth not attributable (about 15%) | Analyst | week 4 |
| No-show data missing until the log carries attendance | Faisal | week 2 |
| Real treatment values replace the AED 650 placeholder | Faisal | week 6 |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `web-developer` | Build and test the four events | week 1 |
| `ppc-specialist` | Use the UTM rules and `generate_lead` as primary | week 1 |
| `account-manager` | Sign off the plan | week 1 |
