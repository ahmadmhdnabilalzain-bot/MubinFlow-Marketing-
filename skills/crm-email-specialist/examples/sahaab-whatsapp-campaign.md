# Email or WhatsApp campaign build sheet (`email-campaign`)

- Client: Sahaab Skin Clinic (fictional)
- Version: v1, 2027-03-23
- Author: `crm-email-specialist`
- Status: in review
- Built from: `marketing-strategy` v2, `copy-deliverable` v3,
  `design-deliverable` v1, `measurement-plan` v2
- Sign-off: `performance-lead`, pending
- Client approval: Dr Reem (medical director), 2027-03-22, written
  approval in the project folder
- Release: Faisal (operations manager), daily, level 1

Example. Contacts: Dr Reem (signs off claims) and Faisal (operations).

## 1. Campaign

- Campaign S-03: "Laser hair removal, spring booking window" (WhatsApp
  with an email twin). Send: Tuesday 11:00 Gulf time.
- Objective: 40 booked laser consultations in 14 days at no more than
  AED 260 each in agency effort and media; read date: day 15.
- Funnel check: 72 per cent of bookings attend and 48 per cent of those
  buy a treatment, so 40 bookings give about 29 visits and 14
  treatments. The cost cap is read against contribution per patient,
  using the measurement pack's unit economics file.

## 2. Inputs

`marketing-strategy` v2; `copy-deliverable` v3 (English, Arabic) cleared
by Dr Reem; `design-deliverable` v1 (header image, no before-and-after
images); `measurement-plan` events: booking confirmed, attended.
The clinic's healthcare advertising approval reference is on the sheet
as supplied by Faisal; no send until it is present.

## 3. Audience

- Segment: contacts who opted in on WhatsApp for offers and asked about
  laser or visited the laser page in 180 days; 1,140 contacts.
- Exclusions with counts: opted out 36; messaged in last 7 days 90;
  open complaint 4; current laser patients mid-course 118. Final 892.
- Consent: WhatsApp opt-in at the booking form and reception QR, wording
  v2, date stored; sample of 20 checked.

## 4. Message

- Template `laser_spring_offer_ar`, `laser_spring_offer_en`: category
  Marketing. Body states the consultation price and the booking window;
  no outcome claims, no "permanent", no guarantees.
- English: "Hi {{1}}, our laser hair removal consultations are open at
  Sahaab until 30 April. Book a 20-minute consultation with our doctor
  team: AED 650 first visit. Reply BOOK or tap below."
- Arabic: "أهلاً {{1}}، حجوزات استشارات إزالة الشعر بالليزر مفتوحة في
  سحاب حتى ٣٠ أبريل. احجزي استشارة مدتها ٢٠ دقيقة مع فريق الأطباء:
  ٦٥٠ درهماً للزيارة الأولى. اكتبي احجز أو اضغطي الزر." (Laser consults
  open until 30 April; 20-minute doctor-team consultation, AED 650 first
  visit; reply BOOK or tap.)
- Buttons: Book now (URL with UTM), Not interested (opt-out). Footer:
  "Reply STOP to stop offers."
- Gender: Arabic uses the feminine form by default for the female
  segment; the male laser segment gets a masculine template.

## 5. Build checks

Both templates approved; category matches (offer language, so
marketing); variable sample matches; link tested on iPhone and Android;
Arabic renders right-to-left in the chat view; business name and
number verified.

## 6. Send plan

- Tier: a new business portfolio starts at 250 unique contacts in a
  rolling 24 hours, shared by all its numbers [S14]: send 250 a day
  over four days, ordered by recent engagement. Per-user cap unknown;
  stop if error 131049 appears [S15].
- Release gate: a person releases each day's batch after the previous
  day's quality rating shows green. Named releaser: Faisal.
- Stop rules: quality rating drops to medium, blocks above 2 per cent
  of a batch, or any complaint about content.
- Hand-over: any reply other than BOOK or STOP goes to reception,
  answered inside 10 minutes in clinic hours; medical questions go to a
  doctor; the bot does not answer them.
- Cost: marketing conversations at the current UAE rate from the rate
  card, read on send day [S10]; estimated cost recorded in the sheet.

## 7. Measurement

Primary: confirmed bookings from the link and from replies (reception
records the source). Guardrails: opt-out rate under 1.5 per cent,
quality rating. Source field: whatsapp, campaign S-03.

## Open items
| Item | Owner | Due |
|---|---|---|
| Healthcare advertising approval reference on the sheet | Faisal | 2027-03-23 |
| Pre-send evidence for each daily batch | `crm-email-specialist` | daily |
| Performance lead sign-off | `performance-lead` | 2027-03-24 |

## Hand-off
| To | What they do next | By |
|---|---|---|
| Faisal | Release each day's batch of 250 | daily |
| Reception | Answer replies inside 10 minutes in clinic hours | live |
| `marketing-analyst` | Read bookings and source on day 15 | 2027-04-08 |
