# Landing page requirements (`landing-page-spec`)

- Client: Sahaab Skin Clinic (fictional)
- Version: v1, 2026-12-06
- Author: `cro-specialist`
- Status: released
- Built from: `marketing-strategy` v1, `measurement-plan` v2,
  `performance-report` v2, `optimisation-plan` v1
- Sign-off: `performance-lead`, 2026-12-06
- Client approval: Dr Reem (medical director), 2026-12-07, written
  approval filed in the client folder
- Release: Faisal (client operations manager), 2026-12-07, level 1

## Purpose
- Offer: a doctor's consultation for laser hair removal, in English and
  Arabic.
- Audience: women 24 to 45 in Dubai and a growing male segment, mostly
  on phones.
- Main action: "Book on WhatsApp" (Arabic "احجزي عبر واتساب"), type
  whatsapp.
- Secondary actions: "Call", type call; "Request a call back", type
  form.
- Traffic source: Google search ad groups "laser hair removal Jumeirah"
  in English and Arabic, and Meta lead ads.
- Success measure: a booked consultation; the clinic's goal is 95 a
  month at no more than AED 260 each (`marketing-strategy`). Target
  rate: Not known: tracking counts page views only today, so the
  baseline of booked consultations per 100 landing sessions is set in
  the first 4 weeks.
- Lead-quality gate: 72%.
- Basis for the gate: the clinic's current show rate; 48% of attendees
  buy a treatment, so attendance drives revenue.

## Message match
- Ad promises copied exactly:
  - English search ad: "Laser Hair Removal in Jumeirah, Dubai. Book a
    doctor consultation." Page headline: "Laser hair removal in
    Jumeirah, with a doctor's consultation first".
  - Arabic search ad: "إزالة الشعر بالليزر في جميرا – احجزي استشارتك"
    (gloss: Laser hair removal in Jumeirah: book your consultation).
    Page headline: "إزالة الشعر بالليزر في جميرا، تبدأ باستشارة الطبيب"
    (gloss: Laser hair removal in Jumeirah, starting with the doctor's
    consultation).
- First-screen promise for each ad: the doctor's consultation comes
  first, in Jumeirah, bookable on WhatsApp.
- Variant pages: separate Arabic and English pages, each linked from
  its own ads; male-targeted ads link to the same page with a
  different hero line.

## Page structure
Section 1: First screen.
- Visitor question: "Can I book this quickly, and can I trust it?"
- Content required: headline (2 to 4 words is the aim; no count refuses
  an approved one); support line up to 15 words; buttons; rating; licence line.
- Owner: `copywriter`.
- Component notes: sticky WhatsApp button on scroll; buttons 48 px.

Section 2: What happens at the consultation.
- Visitor question: "What will they do to me?"
- Content required: three steps, up to 20 words each, with the time
  each takes.
- Owner: `copywriter`.
- Component notes: numbered steps, mirrored in Arabic.

Section 3: Who does it.
- Visitor question: "Who will treat me, and are they qualified?"
- Content required: three doctors, up to 30 words each, with photo,
  qualifications and licence number.
- Owner: Dr Reem (medical director), as signer.
- Component notes: one stacked block per doctor, not a row of equal
  cards; photos under 30 KB each.

Section 4: Price clarity.
- Visitor question: "What will the consultation cost?"
- Content required: consultation fee incl. VAT as confirmed by Faisal,
  and one sentence (up to 25 words) that treatment prices follow.
- Owner: Faisal (client operations manager), for the fee.
- Component notes: fee shown in one plain text block, no image.

Section 5: Reviews.
- Visitor question: "Do other patients recommend it?"
- Content required: Google rating 4.3 from 212 reviews with link; three
  named reviews of up to 40 words (permission held); Arabic beside
  English.
- Owner: `copywriter`.
- Component notes: static dated markup, updated by the client's
  team; no review widget.

Section 6: Questions.
- Visitor question: "Is it safe, and how many sessions will I need?"
- Content required: five answers of up to 60 words on comfort, safety,
  sessions, after-care, cancellation; approved by Dr Reem as signer.
- Owner: `copywriter`.
- Component notes: accordion that opens without script.

Section 7: Booking.
- Visitor question: "How do I book, and where are you?"
- Content required: form and WhatsApp button; address, map, hours.
- Owner: `copywriter`.
- Component notes: form as in "Form and contact route"; map is a link,
  not an embed.

## First screen
- Headline: English "Laser hair removal in Jumeirah, with a doctor's
  consultation first" (10 words); Arabic as in Message match.
- Support line: "Book in minutes on WhatsApp; a doctor sees you first."
  (10 words, within the limit of 15).
- Main action, proof and image: "Book on WhatsApp" (Arabic "احجزي عبر
  واتساب"), buttons 48 px high; proof "4.3 from 212 Google reviews",
  linked; image of the clinic reception, no models promising results,
  alt text in the page language.
- Visible at 360 by 640 CSS px: headline, support line, WhatsApp
  button, rating.

- Depth: the client chooses live 3D, film or 3D made in advance for this
  screen (5bb); it loads after the headline and buttons, over the still.

## Proof and trust
| Item | Where | Source | Client approval |
|------|-------|--------|-----------------|
| Licence line | first screen, footer | Faisal, as given | Not known: |
| Doctor profiles | section 3 | Dr Reem | Dr Reem, 2026-12-07 |
| Google rating | first screen, 5 | Google profile, dated | Not applicable: |
| Named reviews | section 5 | written permission | Not known: |
- Local trust signals: licence line "Licensed healthcare facility,
  Jumeirah, Dubai" with the authority and number as given by the
  clinic; address, phone and WhatsApp numbers in the footer and at
  every section break; opening hours; payment methods Not known:
  asked of Faisal.

## Form and contact route
- Fields in order:
  - Full name: text, required; the clinic greets by name.
  - Mobile number: phone, required; the clinic replies by WhatsApp.
  - Preferred day and time: select, optional; lets staff offer a slot.
  - Treatment area: select, optional; sets the consultation length.
- Phone field rules: accepts `05x`, `+971`, `00971`; validated by a
  phone library and normalised to E.164 [S47].
- WhatsApp route: `https://wa.me/9715XXXXXXXX?text=` with the prefill
  in each language [S45].
  - English: "Hi, I would like to book a laser hair removal
    consultation."
  - Arabic: "مرحباً، أرغب بحجز استشارة لإزالة الشعر بالليزر."
    (gloss: Hello, I would like to book a laser hair removal
    consultation.)
- Call route: `tel:` link on the "Call" button; hours 09:00 to 21:00,
  Saturday to Thursday, as the clinic confirms.
- Booking widget: Not applicable: the clinic books by WhatsApp and
  phone; no widget is installed.
- Validation and error text: English "Enter a mobile number such as
  050 123 4567"; Arabic "أدخلي رقم جوال صحيح مثل 050 123 4567"; shown
  beside the field after it is left, not only on submit.
- Reply promise: Faisal's team answers within 15 minutes in opening
  hours; out of hours an automatic note gives the next reply time
  [judgment].
- Thank-you behaviour: English "We will message you on WhatsApp within
  15 minutes"; Arabic "سنراسلك على واتساب خلال 15 دقيقة"; the clinic's
  number to save.
- Consent line under the form: "We use your number only to reply about
  your booking" with a link to the privacy notice; Arabic version in
  the same place.

## Bilingual and RTL
- Languages shipped: Arabic and English as separate pages; the Arabic page is
  built, not translated by a widget: `dir="rtl"` `lang="ar"`, logical spacing,
  icons mirrored with direction, numbers and Latin terms isolated [S52]. Switch:
  top corner, labelled `العربية` and `English`, keeping the visitor on the
  equivalent page. Numerals: Western digits on both pages. Arabic copy: Modern
  Standard Arabic, feminine address for the main audience, put through the
  gulf-reader's attested-usage check
  (`../../gulf-reader/frameworks/attested-usage.md`).
- Fonts: one Arabic and one Latin family, two weights each, 60 KB in
  total (the budget below); system fallbacks.
- Input handling: fields accept Arabic and Latin text; Arabic-Indic and
  Western digits are both accepted and converted to Western digits.

## Technical requirements
- Page weight budget, copied from the web-developer pack's performance
  budget file (landing page column): hero image 100 KB, fonts 60 KB,
  at most 5 third-party requests, total transfer 500 KB; targets LCP
  2.5 s, INP 200 ms, CLS 0.1 [S2][S3]. Today the booking page weighs
  about 2.6 MB with a 1.9 MB hero, a lab LCP of 4.6 s and a layout
  shift of 0.18. No sliders.
- Events to fire, copied from `measurement-plan` v2 by name:
  `click_whatsapp`, `click_to_call`, `form_start`, `generate_lead`,
  `booking_confirmed`; each with `language` and `page_type`. This spec
  defines none.
- Consent handling: as in `measurement-plan` v2.
- Accessibility: 48 px targets [S16], visible labels [S10], contrast
  checked.
- No pop-ups on first load.

## Compliance and client approval
- Claims needing the named signer: every doctor claim and profile, and
  all answers in section 6, by Dr Reem; recorded with date and place of
  proof. Regulator approval of the advertising, if the ads require it,
  is obtained before launch. Price: the fee is shown as the final
  payable price, VAT as the clinic's accountant confirms (the agency's
  working rule [judgment]).
- Content not allowed on the page: before-and-after images and outcome
  promises, because healthcare advertising is restricted and needs the
  regulator's approval before it runs.
- Compliance pack file used: `healthcare-advertising.md` in the
  [compliance pack](../../compliance/SKILL.md).

## Launch and test plan
- QA steps: iOS and Android, both languages, a test booking arriving at
  Faisal's phone. Launch date 2027-01-05.
- Page release: Faisal (client operations manager), level 1, once
  the automated gates have passed.
- Rollback condition: form submits fall by half in the first 3 days
  against the plan; revert to the old page and investigate.
- First test: none queued. The page cannot be tested in the first 8
  weeks (no baseline); at the clinic's traffic the route is the
  [low-traffic playbook](../playbooks/low-traffic-pages.md).

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Regulator permission for ads, if required | Faisal (operations) | 2027-01-04 |
| Licence number and authority line | Faisal (operations) | 2026-12-09 |
| Three named reviews with permission | Faisal (operations) | 2026-12-10 |
| Payment methods for the footer | Faisal (operations) | 2026-12-10 |
| Build the events (page views only) | `web-developer` | 2027-01-05 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | builds `landing-page-build` to budget, events | 2026-12-21 |
| `copywriter` | writes the sections in both languages | 2026-12-11 |
| `graphic-designer` | produces the reception hero under 100 KB | 2026-12-11 |
| `ppc-specialist` | points ad groups to the page once live | 2027-01-05 |
