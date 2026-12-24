# Email or WhatsApp campaign build sheet

**Advice only: not a service we sell.**

- Client: Sahaab Skin Clinic (fictional)
- Version: v1, 2026-12-15
- Author: `crm-email-specialist`
- Status: signed off
- Built from: `marketing-strategy` v2, `copy-deliverable` v3,
  `design-deliverable` v1, `measurement-plan` v2
- Sign-off: `performance-lead`, 2026-12-16
- Client approval: Dr Reem (medical director), 2026-12-15, written
  approval in the project folder
- Release: Faisal (operations manager), 2026-12-17, level 1

## Campaign
- Campaign S-03, "Laser hair removal, winter booking window".
- Channel: mixed
- Send: 2026-12-17 11:00 UAE time on WhatsApp with an email twin, in
  daily batches of 250 for four days.
- Objective: 40 booked laser consultations in 14 days at no more than
  AED 260 each.
- Decision: whether laser becomes an always-on WhatsApp offer for the
  next quarter.
- Funnel: 72 per cent of bookings attend and 48 per cent of those buy a
  treatment, so 40 bookings give about 29 visits and 14 treatments; the
  cost cap is read against contribution per patient (measurement pack,
  unit economics file).

## Inputs
- `marketing-strategy` v2; `copy-deliverable` v3 in English and Arabic;
  `design-deliverable` v1 (header image); `measurement-plan` v2 with the
  events booking confirmed and attended.
- Notes: the clinic's healthcare advertising approval reference is due on the
  sheet from Faisal (open item; no batch goes without it); copy cleared by Dr
  Reem; no before-and-after images.
- Missing: the approval reference (open item); no batch goes without it.

## Audience
- Segment: opted in on WhatsApp for offers and asked about laser or
  visited the laser page in 180 days; rule `wa_offers = yes and
  (laser_enquiry or laser_page_180d)`; 1,140 contacts.
- Source: the WhatsApp opt-in list held in the clinic CRM.
- Exclusions: opted out 36; messaged in last 7 days 90; open complaint 4;
  patients mid-course 118; final count 892.
- Consent basis: WhatsApp opt-in at the booking form and the reception
  QR, wording v2; screened against the Do Not Call register as the
  compliance pack reads it.
- Consent proof: opt-in date and wording stored per contact in the CRM;
  a sample of 20 checked on 2026-12-15.
- Seed list: Faisal on an iPhone; the reception phone on an Android.

## Message
- Sender: Sahaab Skin Clinic, WhatsApp business number +971 4 000 0000;
  reply-to reception on the same number.
- Version, English: template `laser_winter_offer_en`, category
  marketing, variable {{1}} first name. "Hi {{1}}, our laser hair
  removal consultations are open at Sahaab until 30 January. Book a
  20-minute consultation with our doctor team: AED 650 first visit. Reply
  BOOK or tap below."
- Version, Arabic: template `laser_winter_offer_ar`, category marketing,
  variable {{1}} first name. "أهلاً {{1}}، حجوزات استشارات إزالة الشعر
  بالليزر مفتوحة في سحاب حتى ٣٠ يناير. احجزي استشارة مدتها ٢٠ دقيقة مع
  فريق الأطباء: ٦٥٠ درهماً للزيارة الأولى. اكتبي احجز أو اضغطي الزر."
  (Laser consults open until 30 January; 20-minute doctor-team
  consultation, AED 650 first visit; reply BOOK or tap.)
- Body: one call to action, the Book now button, URL
  `https://sahaab.example/laser-consultation`.
- UTM: source `whatsapp`, medium `whatsapp`, campaign
  `sah_dxb_lgn_wa_laser-winter_202612`.
- Buttons: Book now opens the booking page; Not interested opts the
  contact out of offers at once.
- Language and direction: English, and Arabic right-to-left; the male
  laser segment gets a masculine Arabic template.

## Build checks
- Template approval: both templates approved and the category fits.
- Variable: matches the approved sample.
- Links: the link tested on an iPhone and an Android.
- Rendering: Arabic reads right-to-left in the chat view.
- Identity: business name and number verified.
- Footer: "Reply STOP to stop offers" present.

## Send plan
- Schedule: four daily batches of 250 at 11:00, inside the 09:00 to 18:00
  working window, time zone Asia/Dubai; cap of one marketing message a
  week per contact.
- Release gate: threshold 250 contacts, so every daily batch is released
  by the client after the previous day's quality rating shows green;
  releaser Faisal (operations manager). A new business portfolio starts
  at 250 unique contacts in a rolling 24 hours.
- Stop rules: quality rating falls to medium, blocks above 2 per cent of
  a batch, or any complaint about content. Safe stop: pause, log it and
  tell the performance lead; restarting is a release.
- Holdout: Not applicable: the list is too small for a holdout.
- Hand-over: any reply other than BOOK or STOP goes to reception inside
  10 minutes in clinic hours; medical questions go to a doctor.

## Measurement
- Primary: confirmed bookings from the link and from replies; guardrails
  opt-out rate under 1.5 per cent and the quality rating; attribution
  window 14 days; read date 2027-01-03; the report goes to
  `marketing-analyst`.
- Source field: source `whatsapp`, campaign
  `sah_dxb_lgn_wa_laser-winter_202612`.

## Open items
| Item | Owner | Due |
|---|---|---|
| Approval reference on the sheet | Faisal (operations manager) | 2026-12-16 |
| Pre-send evidence per batch | `crm-email-specialist` | before send |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `marketing-analyst` | Read bookings and source on day 15 | 2027-01-03 |
