# Measurement plan (`measurement-plan`)

- Client: Sahaab Skin Clinic (fictional)
- Version: v2, 2027-01-05
- Author: `marketing-analyst`
- Status: signed off
- Built from: `client-brief` v1, `access-checklist` v1,
  `marketing-strategy` v1, `budget-allocation` v1
- Sign-off: `account-manager`, 2027-01-08

## Baseline and tracking audit
- Baseline: 55 new-patient consultations a month (clinic booking log,
  2026-10 to 2026-12 mean). Nothing else is recorded by source.
- Audit result: tracking counts page views only; no conversion event on
  the site; no call tracking; no source on any booking. Severity: blocks
  decisions on cost per booking.
- Reporting in AED, Gulf Standard Time, week starting Monday.

## Decisions
- Scale or cut each channel: `performance-lead`, weekly.
- Move budget between Meta and Google: `performance-lead`, monthly.
- Judge landing page changes: `cro-specialist`, monthly.
- Decide on a no-show reminder flow: `crm-email-specialist`, quarterly.

## KPI map
Columns: KPI, events, data source, target, basis. KPIs come from
`marketing-strategy` v1; definitions are in the measurement pack.
- Booked new-patient consultations (outcome): `booking_confirmed`;
  booking log; 95 a month; basis: client goal.
- Cost per booked consultation (outcome): spend over `booking_confirmed`;
  ad platforms and booking log; at most AED 260; basis: client goal.
- Leads (driver): `generate_lead`, `click_whatsapp`, `click_to_call`;
  GA4 and call tracking; Not known: set after four weeks of data; basis:
  history.
- Show rate (driver): booking log attendance; 72% (fixture figure);
  basis: history.
- Landing page conversion (diagnostic): GA4; Not known: baseline in week
  2; basis: history.

## Events
Events to expect and what should exist: none exist today; all four are
built in week 1. Names follow the measurement pack's event taxonomy.
- `generate_lead`: form submitted; parameters `lead_source`, `service`;
  key event yes; value AED 0; builder `web-developer`; test: a test
  lead shows in the debug view.
- `click_whatsapp`: tap on the chat link; parameter `service`; key
  event yes; value AED 0; builder `web-developer`; test: debug view.
- `click_to_call`: tap on the phone link; key event yes; value AED 0;
  builder `web-developer`; test: debug view.
- `booking_confirmed`: staff mark a booking in the log, sent by
  Measurement Protocol; key event yes; value AED 650 (the average first
  visit) until real values arrive; builder `marketing-analyst`.
- Offline: calls and WhatsApp are captured with numbers per channel and a
  prefilled message code (SK-IG, SK-GA). Web events probably capture 40
  to 60% of bookings `[judgment]`; four weeks of the log give the ratio.

## UTM rules
Lower case; medium `paid-social`, `cpc`, `email`; campaign names follow
the shared pattern, for example `sah_dxb_lgn_meta_laser-hair_202701`.
The register sits in the plan sheet; nobody tags by hand.

## Data sources and joins
Columns: source, account id, route, refresh, lag, owner.
- Meta Ads: account held by Faisal; scheduled pull; daily; about 1 day;
  `marketing-analyst`.
- Google Ads: account held by Faisal; scheduled pull; daily; about 1 day;
  `marketing-analyst`.
- GA4: property held by Faisal; Data API; daily; 1 day;
  `marketing-analyst`.
- Booking log: Faisal's sheet; weekly export; weekly; Faisal.
- Join on date and campaign key; money in AED; accounts set to Dubai time.

## Attribution stance
- Outcome question: the booking log. Channel question: GA4 first touch plus
  source codes. Campaign question: platform data calibrated by the log
  ratio.
- Tolerances: the measurement pack's data-quality checklist.

## Consent, privacy and retention
- Banner with granular choices; consent mode on every page; modelling
  expected: no, at this volume. Retention 14 months.
- No patient detail in any report; advertising content goes through the
  clinic's medical review and the regulator's process outside this plan.

## Reporting rhythm
- Weekly `performance-report` on Monday; monthly `client-report` on day 4.
- Alerts: spend over 120% of daily plan; zero booking events in 24 hours.
- Recipients: `account-manager` and `performance-lead`.

## Build list
Columns: task, owner, due, verified by.
- Four events built: `web-developer`; 2027-01-12; Analyst, debug view.
- Call tracking numbers live: Faisal; 2027-01-12; Analyst, test call.
- Booking log source and attendance columns: Faisal; 2027-01-12; Analyst.
- Measurement Protocol sender for `booking_confirmed`: `marketing-analyst`;
  2027-01-19; test booking.

## Open items
| Item | Owner | Due |
|---|---|---|
| Walk-ins (about 15%) cannot be attributed | `marketing-analyst` | 2027-02-02 |
| No-show data missing until the log carries attendance | Faisal | 2027-01-19 |
| Real treatment values replace the AED 650 placeholder | Faisal | 2027-02-16 |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `web-developer` | Build and test the four events | 2027-01-12 |
| `ppc-specialist` | Use the UTM rules; `generate_lead` primary | 2027-01-12 |
| `seo-specialist` | Use the UTM rules and events | 2027-01-12 |
| `crm-email-specialist` | Use the events; plan the reminder flow | 2027-01-19 |
| `marketing-strategist` | Check the KPI map | 2027-01-12 |
| `performance-lead` | Use targets and the weekly rhythm | 2027-01-12 |
| `cro-specialist` | Use `generate_lead` as the test metric | 2027-01-19 |
| `social-media-manager` | Use UTM rules for bio and story links | 2027-01-12 |
