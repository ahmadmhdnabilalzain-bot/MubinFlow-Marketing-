# Conversion assessment (`assessment-conversion`)

- Client: Sahaab Skin Clinic (fictional; the pages are invented)
- Version: v1, 2026-12-06
- Author: `cro-specialist`
- Status: signed off
- Built from: `client-brief` v1
- Sign-off: `performance-lead`, 2026-12-07

## Looked at
- A booking is a consultation by phone or WhatsApp; no CRM; tracking counts page
  views; intake; given; 2026-12-06 09:00
- Home page, mobile; sahaab.example/; seen; 2026-12-06 09:10
- Laser hair removal page, mobile; sahaab.example/laser-hair-removal; seen;
  2026-12-06 09:18
- Booking page, mobile; sahaab.example/book; seen; 2026-12-06 09:25
- Booking page, desktop; sahaab.example/book; seen; 2026-12-06 09:31
- Results for "laser hair removal dubai"; web search; read; 2026-12-06 09:40
- A rival clinic's booking page, mobile; rival page from results; seen;
  2026-12-06 09:48

## Coverage

- home: read 1 of 1
- service: read 6 of 6
- about: read 1 of 1
- contact: read 1 of 1
- guide: read 2 of 2

## Findings
- F1 (observed, high): The booking page weighs 2.6 MB on mobile, 1.9 MB of it
  one photo. Evidence: 2.6 MB, 61 requests; one hero image of 1.9 MB; row 4.
- F2 (observed, medium): The booking page loaded in 4.6 seconds, measured once,
  in a lab. Evidence: Lab load time for row 4; not real visitors.
- F3 (observed, high): A booking needs a call or a message; the page has no
  form. Evidence: One phone link and one WhatsApp link; no form fields; row 4.
- F4 (observed, medium): The WhatsApp button says "Contact", not what happens
  next. Evidence: Button words "Contact"; no hours or reply time; row 4.
- F5 (observed, high): The laser page makes outcome claims with no named doctor
  beside them. Evidence: Heading "Permanent results"; no doctor shown; row 3.
- F6 (observed, medium): A chat widget opens over the booking button on a small
  screen. Evidence: Widget script and the picture of the first screen; row 4.
- F7 (assumed, medium): Some visitors probably leave before the page finishes
  loading. Evidence: Weight and lab time; no analytics.
- F8 (observed, low): The rival page shows prices from and the named doctor
  above the fold. Evidence: Row 7.

## Opportunities
- O1: Resize the hero photo and load the chat widget after the page, then
  re-look. Because: F1, F2, F6. Effect: The booking page opens quickly and the
  button is not covered. Effort: small. Needs: Edit access to the site. Can
  start: after-connection.
- O2: Put a three-field enquiry (name, number, treatment) beside the WhatsApp
  button, with the words "we reply within the hour in opening times". Because:
  F3, F4. Effect: A visitor can ask for a consultation without a call, and knows
  what comes next. Effort: medium. Needs: Faisal confirms the reply promise; a
  place to receive forms. Can start: needs-client.
- O3: Rewrite the laser page claim, add the named doctor and send the wording to
  Dr Reem and compliance before it is published. Because: F5, F8. Effect: The
  page speaks as a doctor's clinic and avoids a claim the regulator restricts.
  Effort: medium. Needs: Dr Reem's approval; regulator approval where required.
  Can start: needs-client.

## Not assessed
- Where visitors leave. Why: No analytics access. Would let it be: Analytics
  with a booking event.
- What visitors do on the page. Why: No recording tool. Would let it be: A
  recording tool, with consent.
- Why people book or do not. Why: Needs their words. Would let it be: Five
  patient conversations.
- Real-user speed. Why: A lab look is one machine. Would let it be: The field
  report.
- Arabic pages. Why: None exist. Would let it be: A decision on an Arabic site.

## Do not
- An A/B test now. Why: No count of bookings exists to size it.
- Before-and-after pictures. Why: The regulator restricts them.
- A conversion rate target. Why: No baseline is counted.

## Top three
- O1, O2, O3

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Analytics with a booking event | Faisal, operations manager | 2026-12-12 |
| Doctor reviews laser page wording | Dr Reem, medical director | 2026-12-12 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `account-manager` | Read O1 to O3 into the recommendation. | 2026-12-08 |
| `marketing-strategist` | Read it into the win plan | 2026-12-08 |
