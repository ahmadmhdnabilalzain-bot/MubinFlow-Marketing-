# Example: measurement plan for Sahaab Skin Clinic

Fictional client: Sahaab Skin Clinic (Jumeirah, Dubai). Plan version 1,
prepared by the Analyst for Account Manager sign-off.

## 1. Header
Currency AED. Time zone Gulf Standard Time (UTC+4). Week starts
Monday. Reporting from the day media goes live.

## 2. Goal and decisions
Goal: from 55 to 95 new-patient consultations a month within six
months at no more than AED 260 per booked consultation; media AED
25,000 a month. Decisions: (1) scale or cut each channel weekly; (2)
move budget between Meta and Google; (3) judge landing page changes;
(4) decide on a reminder flow for no-shows.

## 3. KPI tree
- Outcome: booked new-patient consultations (target 95 a month).
- Drivers: leads (calls, WhatsApp chats, forms), lead-to-booking rate
  (target 60%), show rate.
- Diagnostics: cost per lead, click-through rate, landing page
  conversion, WhatsApp click rate.
- Money: cost per booked consultation (red above AED 260).

## 4. Event map (extract)
| event | source | key event | value |
| form_submit_booking | web | yes | 0 |
| click_whatsapp | web | yes | 0 |
| click_call | web | yes | 0 |
| booking_confirmed | CRM log via Measurement Protocol | yes | 650 |

`booking_confirmed` carries value AED 650, the average first-visit
value from the brief, as a placeholder until the clinic shares real
values. Today tracking counts page views only, so all four events are
new; build before launch.

## 5. Phone and WhatsApp capture
Faisal logs every booking in a shared sheet with source ("Instagram",
"Google", "friend", "walk-in"), call-tracking numbers per channel on the
site, and a WhatsApp message prefilled with a code (SK-IG, SK-GA).
Expected undercount: web events capture perhaps 40 to 60% of bookings
`[judgment]`; the first four weeks' booking log gives the true ratio.

## 6. Parameter rules
Lower case; source = platform (meta, google, tiktok); medium = cpc,
paid_social, email; campaign = `yyyymm_goal_treatment_lang`, for
example `202701_book_laser_ar`. Register kept in the plan sheet;
Faisal's team never creates tags by hand.

## 7. Sources and joins
Meta and Google spend via API pulls into one sheet; GA4 via the Data
API; booking sheet by weekly export. Join on date and campaign key.
AED throughout; ad accounts billed in AED, account time zone set to
Dubai.

## 8. Attribution stance
Outcome question: the booking log. Channel question: analytics
first-touch plus codes. Campaign question: platform data calibrated by
the log ratio. Tolerance: platform against log within 30%.

## 9. Consent and privacy
Banner with granular choices; consent mode on all pages; modelling not
expected at this volume. Retention 14 months. No patient detail in any
report; healthcare advertising content reviewed by Dr Reem and the
regulator's process before it runs, outside this plan.

## 10. Rhythm
Weekly `performance-report` Monday; monthly `client-report` day 4;
alerts for spend over 120% of daily plan and zero booking events in 24
hours.

## 11. Gaps
Walk-ins from word of mouth not attributable (estimate 15% of
bookings); no-shows unknown until the CRM log carries attendance.
Build list: events (web developer, week 1), call tracking (Faisal,
week 1), booking log columns (Faisal, week 1), test orders and a
DebugView check (Analyst, week 2).
