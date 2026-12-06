# Landing page requirements (`landing-page-spec`)

- Client: Sahaab Skin Clinic (fictional)
- Version: v1, 2026-12-06
- Author: `cro-specialist`
- Status: signed off
- Built from: `marketing-strategy` v1, `measurement-plan` v2,
  `performance-report` v2, `optimisation-plan` v1
- Sign-off: `performance-lead`, 2026-12-06
- Client approval: Dr Reem (medical director), 2026-12-07, written
  approval filed in the client folder

## Purpose

- Offer and audience: a doctor's consultation for laser hair removal,
  English and Arabic page; women 24 to 45 in Dubai plus a growing male
  segment, mostly on phones.
- Main action: "Book on WhatsApp" (Arabic "احجزي عبر واتساب"), type
  whatsapp; secondary actions call and form.
- Traffic source: Google search ad groups "laser hair removal Jumeirah"
  in English and Arabic, and Meta lead ads.
- Success measure: a booked consultation; clinic goal 95 a month at no more
  than AED 260 each (`marketing-strategy`); booked consultations per 100
  landing sessions, target rate Not known: tracking counts page views only
  today, so the baseline is set in the first 4 weeks; lead-quality gate: at
  least 72% of booked consultations attended, the clinic's current show rate;
  48% of attendees buy a treatment, so attendance drives revenue.

## Message match
- Ad promises copied exactly. English search ad: "Laser Hair Removal in
  Jumeirah, Dubai. Book a doctor consultation." Page headline: "Laser hair
  removal in Jumeirah, with a doctor's consultation first".
- Ad (Arabic, search): "إزالة الشعر بالليزر في جميرا – احجزي استشارتك"
  (Laser hair removal in Jumeirah: book your consultation). Page
  headline: "إزالة الشعر بالليزر في جميرا، تبدأ باستشارة الطبيب"
  (Laser hair removal in Jumeirah, starting with the doctor's
  consultation).
- Separate Arabic and English pages, each linked from its own ads.
  Male-targeted ads link to the same page with a different hero line.

## Page structure
1. First screen: headline, one line of support, call to action
   buttons, rating, licence line. Owner: copywriter.
2. What happens at the consultation: three steps with the time each
   takes. Question answered: "What will they do to me?"
3. Who does it: three doctors with photos, qualifications and licence
   numbers (Dr Reem's team); signer: Dr Reem.
4. Price clarity: consultation fee incl. VAT as confirmed by Faisal,
   and a statement that treatment prices follow the consultation.
5. Reviews: Google rating 4.3 from 212 reviews with link, and three
   named reviews (permission held); Arabic reviews beside English.
6. Questions: comfort, safety, number of sessions, after-care,
   cancellation. Answers written by the copywriter, approved by
   Dr Reem as the client's named signer.
7. Booking: form and WhatsApp; clinic address, map, opening hours.

No before-and-after images and no outcome promises appear on this
page; healthcare advertising requires the regulator's approval before
it runs, and outcome claims are restricted (see the client's
constraints and the [compliance pack](../../compliance/SKILL.md)).

## First screen
- Headline of 8 words or fewer, support line of 15 words or fewer.
- Primary action: "Book on WhatsApp" (Arabic: "احجزي عبر واتساب").
  Secondary: "Call" and "Request a call back". Buttons 48 px high.
- One proof element: "4.3 from 212 Google reviews", linked.
- Image: the clinic reception or treatment room, no models promising
  results; alt text in the page language.
- Visible without scrolling: headline, support line, WhatsApp button,
  rating.

## Proof and trust
- Facility licence line: "Licensed healthcare facility, Jumeirah,
  Dubai" with the licensing authority and number as given by the
  clinic (source: Faisal). Doctors' qualifications: client approval
  from Dr Reem.
- Rating and reviews: live Google data, refreshed monthly; never
  edited.
- Address, phone and WhatsApp numbers in the footer and on every
  section break; opening hours.

## Form and contact route
- Fields: full name; mobile number; preferred day and time (select);
  treatment area (select). Four fields.
- Phone: accepts `05x`, `+971`, `00971`; validated by a phone library
  and normalised to E.164 [S47].
- WhatsApp: `https://wa.me/9715XXXXXXXX?text=` with the Arabic or
  English prefill below [S45].
  - English: "Hi, I would like to book a laser hair removal consultation."
  - Arabic: "مرحباً، أرغب بحجز استشارة لإزالة الشعر بالليزر."
    (Hello, I would like to book a laser hair removal consultation.)
- Replies: Faisal's team answers within 15 minutes in opening hours;
  out of hours, an automatic note gives the next reply time [judgment].
- Thank-you state: "We will message you on WhatsApp within 15
  minutes" with the clinic's number to save.
- Consent line under the form: how the number is used and a link to
  the privacy notice.

## Bilingual and RTL
- Arabic page is built, not translated by a widget: `dir="rtl"`
  `lang="ar"`, logical spacing, mirrored icons with direction (arrows,
  progress), numbers and Latin terms isolated [S52].
- Language switch: top corner, labelled `العربية` and `English`,
  keeping the visitor on the equivalent page.
- Form inputs accept Arabic and Latin text and digits; error text in
  the page language.
- Arabic copy: Modern Standard Arabic, feminine address for the main
  audience, reviewed by a native reader.

## Technical requirements
- Page weight budget, copied from the web-developer pack's performance
  budget file (landing page column): hero image 100 KB, fonts 60 KB,
  at most 5 third-party requests, total transfer 500 KB. Today the
  booking page weighs about 2.6 MB with a 1.9 MB hero, a lab LCP of
  4.6 s and a layout shift of 0.18, against LCP 2.5 s, INP 200 ms and
  CLS 0.1 [S2][S3]. No sliders.
- Events, copied from `measurement-plan` v2 by the measurement pack's
  names: `click_whatsapp`, `click_to_call`, `form_start`,
  `generate_lead`, `booking_confirmed`; each with `language` and
  `page_type`. This spec defines no events. Consent as in the plan.
- Accessibility: 48 px targets [S16], visible labels [S10], contrast
  checked.
- No pop-ups on first load.

## Compliance and client approval
- Dr Reem gives client approval for every claim and the doctor
  profiles; it is recorded with date and place of proof.
- Regulator approval of the advertising, if the ads require it, is
  obtained before launch; the page does not go live without the
  clinic confirming it.
- Fee shown as the final payable price, VAT treatment as the clinic's
  accountant confirms (the agency's working rule [judgment]).
- Law and regulator: see the compliance pack, healthcare advertising
  file.

## Launch and test plan
- QA on iOS and Android, both languages, a test booking arriving at
  Faisal's phone. Launch date 2027-01-05; the release is made by
  Faisal (client operations manager) at level 1.
- Rollback: if form submits fall by half in the first 3 days against
  the plan, revert to the old page and investigate.
- First test: none queued. The page cannot be tested in the first 8
  weeks (no baseline); at the clinic's traffic the route is the
  low-traffic playbook.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Regulator permission for the ads, if required | Faisal | 2027-01-04 |
| Licence number and authority line | Faisal | 2026-12-09 |
| Three named reviews with written permission | Faisal | 2026-12-10 |
| Build the events (page views only today) | `web-developer` | 2027-01-05 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | builds `landing-page-build` to budget | 2026-12-21 |
| `copywriter` | writes the sections in both languages | 2026-12-11 |
| `graphic-designer` | produces the reception hero under 100 KB | 2026-12-11 |
| `ppc-specialist` | points ad groups to the page once live | 2027-01-05 |
