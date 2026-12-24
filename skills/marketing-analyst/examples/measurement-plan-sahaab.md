# Measurement plan (`measurement-plan`)

- Client: Sahaab Skin Clinic (fictional)
- Version: v2, 2027-01-05
- Author: `marketing-analyst`
- Status: signed off
- Built from: `client-brief` v1, `access-checklist` v1,
  `marketing-strategy` v1, `budget-allocation` v1
- Sign-off: `account-manager`, 2027-01-08

## Baseline and tracking audit
- Baseline: 55 new-patient consultations a month; source: the clinic's
  booking log; window 2026-10-01 to 2026-12-31 (monthly mean).
- Audit result: only page views are counted today. Faults, each with its
  severity:
  - No conversion event on the site; severity: blocks decisions.
  - No call tracking; severity: blocks decisions.
  - No source on any booking; severity: blocks decisions.
  - Mobile pages are slow and may drop tags; severity: biases decisions.
- Reporting currency AED; time zone Gulf Standard Time; week starts
  Monday.

## Decisions
Each: decision; owner; cadence (weekly, monthly or quarterly).
- Scale or cut each channel; `performance-lead`; weekly.
- Move budget between Meta and Google; `performance-lead`; monthly.
- Judge landing page changes; `cro-specialist`; monthly.
- Advise on a no-show reminder the clinic sends itself;
  `crm-email-specialist`; quarterly.

## KPI map
Each KPI of `marketing-strategy` v1: events or source; data source;
target (unit); basis. Definitions are in the shared measurement pack.
- Booked new-patient consultations (outcome): `booking_confirmed`;
  booking log; 95 a month; basis: client goal.
- Cost per booked consultation (outcome): `booking_confirmed` and spend;
  ad platforms and booking log; at most AED 260; basis: client goal.
- Leads (driver): `generate_lead`, `click_whatsapp`, `click_to_call`; GA4
  and call tracking; target Not known: provisional after 4 to 6 weeks of
  data (from 2027-02-09), full at 13 weeks; basis: history.
- Show rate (driver): source: attendance column of the booking log;
  booking log; 72%; basis: history (the client's own record).
- Landing page conversion (diagnostic): `generate_lead`; GA4; target Not
  known: baseline read on 2027-01-26; basis: history.

## Growth targets
Tier chosen: standard. The rows are the targets record's, unchanged.
- Unpaid reach, instagram: baseline 6,000 (28 days to 2027-01-04,
  scaled to 30); aimed at 7,286 to 18,000 in each of the three months;
  basis: posts a week by kind times the reach of one own post (median
  to best). Read by the analyst, weekly.
- Paid reach, instagram: no reading yet: the first reading is the
  baseline; aimed at 25,000 to 41,667 a month from the boosting sum
  over a published cost for a thousand reached.
- Profile visits, instagram: baseline 140; paid part and unpaid part
  shown apart; basis: reach times the client's own ratio of visits.
- No basis yet: none open.

## Events
Events to expect and what should exist: none exist today; all four are
built by 2027-01-12. Names follow the measurement pack's event taxonomy.
Each event: trigger; parameters; key event; value (AED); builder; test.
- `generate_lead`: form submitted; `lead_source`, `service`; key event
  yes; value AED 0; builder `web-developer`; test: a test lead shows in
  the debug view.
- `click_whatsapp`: tap on the chat link; `service`; key event yes; value
  AED 0; builder `web-developer`; test: a test tap shows in the debug view.
- `click_to_call`: tap on the phone link; `service`; key event yes; value
  AED 0; builder `web-developer`; test: a test tap shows in the debug view.
- `booking_confirmed`: staff mark a booking in the log, sent by
  Measurement Protocol; `service`, `booking_channel`; key event yes; value
  AED 650 (the average first visit) until real values arrive; builder
  `marketing-analyst`; test: a test booking row appears in the event
  list on 2027-01-19.
- Offline: calls and WhatsApp are captured with numbers per channel and a
  prefilled message code (SK-IG, SK-GA). Expected undercount of web events:
  50% of bookings `[judgment]`; four weeks of the log replace the figure.

## UTM rules
- Allowed values: source `facebook`, `instagram`, `google`, `tiktok`, `email`;
  medium
  `paid-social`, `cpc`, `email`; campaign follows the shared pattern, for
  example `sah_dxb_lgn_meta_laser-hair_202701`; content and term from the
  ad name and keyword.
- Case: lower case only. Links are created by `marketing-analyst` and the
  channel specialists; nobody tags by hand. The register sits in the plan
  sheet.

## Data sources and joins
Each source: account id; route (export or API); method; refresh; lag;
owner.
- Meta Ads: account id: read from the connection once the client presses
  Connect; route API; method scheduled pull; refresh daily; lag about 1
  day; owner `marketing-analyst`.
- Google Ads: account id: read from the connection; route API; method scheduled
  pull; refresh daily; lag about 1 day; owner `marketing-analyst`.
- GA4: property id: read from the connection; route API; method Data API;
  refresh daily; lag 1 day; owner `marketing-analyst`.
- Booking log: Faisal's sheet, id Not known: same date; route export;
  method weekly file; refresh weekly; lag 7 days; owner Faisal (operations
  manager).
- Join on date and campaign key; money in AED; time zone Gulf Standard
  Time on every account.

## Attribution stance
- Outcome question: the booking log. Channel question: GA4 first touch
  plus source codes. Campaign question: platform data calibrated by the log
  ratio.
- Tolerances: the measurement pack's data-quality checklist.

## Consent, privacy and retention
- Banner with granular choices; consent mode on every page; modelling
  expected: no, at this volume. Retention 14 months.
- Personal-data rule: no patient detail in any report.
- Content review: Dr Reem (medical director) reviews advertising content
  before it runs; the regulator's process sits outside this plan.

## Reporting rhythm
- Internal `performance-report` on Monday; `client-report` 48 hours
  after each content period, ads monthly.
- Alerts: Meta day spend over 175% of daily, Google over 2 times; zero
  booking events in 24 hours.
- Recipients: `account-manager` and `performance-lead`.

## Build list
Each task: owner; due; verified by; how verified.
- Four events built; `web-developer`; 2027-01-12; verified by
  `marketing-analyst`; how: debug view.
- Call tracking numbers live; Faisal (operations manager); 2027-01-12;
  verified by `marketing-analyst`; how: test call.
- Booking log source and attendance columns; Faisal (operations manager);
  2027-01-12; verified by `marketing-analyst`; how: sample rows.
- Measurement Protocol sender for `booking_confirmed`; `marketing-analyst`;
  2027-01-19; verified by `account-manager`; how: test booking.

## Open items
| Item | Owner | Due |
|---|---|---|
| Walk-ins (about 15%) cannot be attributed | `marketing-analyst` | 2027-02-02 |
| Attendance not in the log | Faisal (operations manager) | 2027-01-19 |
| Real values replace AED 650 | Faisal (operations manager) | 2027-02-16 |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `web-developer` | Build and test the four events | 2027-01-12 |
| `ppc-specialist` | Use the UTM rules; `generate_lead` primary | 2027-01-12 |
| `seo-specialist` | Use the UTM rules and events | 2027-01-12 |
| `crm-email-specialist` | Use the events; advise on the reminder | 2027-01-19 |
| `marketing-strategist` | Check the KPI map | 2027-01-12 |
| `performance-lead` | Use targets and the weekly rhythm | 2027-01-12 |
| `cro-specialist` | Use `generate_lead` as the test metric | 2027-01-19 |
| `social-media-manager` | Use the UTM rules for bio links | 2027-01-12 |
