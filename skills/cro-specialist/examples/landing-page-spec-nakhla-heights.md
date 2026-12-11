# Landing page requirements (`landing-page-spec`): launch registration

- Client: Nakhla Developments (fictional); project Nakhla Heights
- Version: v1, 2026-12-11
- Author: `cro-specialist`
- Status: in review
- Built from: `marketing-strategy` v1, `measurement-plan` v1
- Sign-off: `performance-lead`: Not known: awaiting review
- Client approval: Not known: the named signer has not yet answered on
  the return line, the permit number or the unsold count
- Release: Not known: the client's authorised user releases the launch

All figures below are invented for this example. Same pattern as the
[forms playbook](../playbooks/forms-and-lead-flows.md).

## Purpose
- Offer: registration for the launch event on Saturday 2 January 2027,
  360 apartments, 1 to 3 bedrooms, from AED 950,000 to AED 2.9 million.
- Audience: buyers and investors in the UAE, Saudi Arabia and Kuwait;
  70% on phones; about 30% search in Arabic.
- Main action: "Register for the launch", type form.
- Secondary: "Chat on WhatsApp", type whatsapp.
- Money: AED 380,000 across Meta, Google Search and Snapchat.
- Capacity: the sales team can call back 280 registrants a week.
  Registrations wanted: 2,100 in three weeks (700 a week, 2.5 times
  capacity), so registrations are tiered, not all called.
- Success measure: qualified registrants per AED and event
  attendance; raw registrations are reported but do not decide.

## Message match
- Ad promises copied exactly (final text from `ppc-specialist`):
  - English: "1 to 3 bedroom apartments at Dubai Creek. Launch event
    2 January."
  - Arabic: "شقق من غرفة إلى ثلاث غرف في خور دبي. حفل الإطلاق في
    2 يناير."
    (gloss: Apartments of one to three bedrooms at Dubai Creek. Launch
    event on 2 January.)
- Separate Arabic and English pages, each linked from its own ads.

## Page structure
Section 1: First screen. Visitor question: "What is it, what does it
cost, can I get in?" Owner: `copywriter`.

Section 2: Price and plan. Price band by unit type, sizes, payment plan
in three steps, handover quarter. Open, no form. Owner: Nakhla signer
for figures.

Section 3: Floor plans. One preview per type as an image under 60 KB;
"Full brochure and price list" opens the form. Owner: `graphic-designer`.

Section 4: The place. Map link, distance to Downtown by car, 4
facts of up to 15 words. No invented lifestyle claims.

Section 5: The developer. Past handovers with year and name; only
those the signer confirms. Owner: signer.

Section 6: The event. Date, time, place, what happens, the unsold count
with its time stamp.

Section 7: Register. The form below, plus the WhatsApp button.

Section 8: Footer. Permit number as instructed, company name, privacy
notice, languages, address.

## First screen
- English headline (10 words): "1 to 3 bedroom apartments at Dubai Creek,
  from AED 950,000".
- English support line (14 words): "Register for the launch on Saturday 2
  January and see the full price list."
- English button: "Register for the launch". Second button: "Chat on
  WhatsApp".
- Arabic headline: "شقق من غرفة إلى ثلاث غرف في خور دبي، من 950 ألف
  درهم" (gloss: One to three bedroom apartments at Dubai Creek, from
  950 thousand dirhams).
- Arabic support line: "سجّل لحضور الإطلاق يوم السبت 2 يناير واطّلع على
  قائمة الأسعار كاملة." (gloss: Register for the launch on Saturday
  2 January and see the full price list.)
- Arabic button: "سجّل لحضور الإطلاق". Second: "تواصل عبر واتساب".
- Mirrored layout, Arabic right to left; digits, the phone field and
  the currency amount stay left to right inside the line.
- Visible at 360 by 640 CSS px: headline, support line, register
  button, WhatsApp button, the permit line in small print.
- Review: the arabic-editor with the machine Arabic check and the
  reader panel before release; "checked by automated readers" is the
  most the page claims.

## Proof and trust
| Item | Where | Source | Client approval |
|------|-------|--------|-----------------|
| Permit number | first screen, footer | the signer | Not known: |
| Past handovers | section 5 | the signer | Not known: |
| Unsold count, time-stamped | section 6 | sales inventory | Not known: |
| Developer address, phone | footer | the client | Not known: |

## Form and contact route
First form, name and mobile on screen one:
- Full name: required, one field.
- Mobile: required; country list with +971 default, +966 and +965
  accepted; stored in one format.
- Preferred language or channel: required; WhatsApp, call or email;
  Arabic or English.
- Email: optional.
- Budget range: optional, one list: under AED 1 m, 1 to 1.5 m, 1.5
  to 2.5 m, over 2.5 m.

- One unticked consent box per channel used, text: "I agree to be
  contacted by WhatsApp / phone / email about Nakhla Heights." and a
  link to the privacy notice.
- Not asked: nationality, passport, Emirates ID, any upload.
- After submit: thank-you with the event details and "A consultant will
  WhatsApp you within one working day"; an instant WhatsApp
  confirmation goes to those who ticked WhatsApp.
- Tiers (set from budget and timeline in the CRM): A within 4 hours,
  up to 140 a week; B within 24 hours, up to 140; C message and
  brochure only. The promise stays true for every tier.

## Bilingual and RTL
- Languages: English and Arabic pages, a switch at the top corner
  labelled `العربية` and `English`, keeping the visitor on the same
  section.
- Mirrored layout in Arabic; digits, the phone field and amounts stay
  left to right inside the line; Arabic numerals not forced.
- Arabic copy source: written natively by the `copywriter`, never a
  translation of the English; reviewed by the `arabic-editor`.
- Fonts: one Arabic family and one Latin family, two weights each,
  under 120 KB in all.
- Input: the phone field accepts Latin and Arabic-Indic digits and
  normalises them.

## Technical requirements
- Largest content on phone 4G: at most 2.5 s; layout shift at most 0.1;
  interaction delay at most 200 ms (75th percentile in the field) [S2].
- First load under 1.2 MB before interaction; one hero image under
  120 KB; the video is loaded on tap, not on load.
- No pop-up on load or in the first 30 seconds; no sticky element over
  the form fields.
- Colour contrast and tap targets at WCAG 2.2 AA; 48 px buttons.

Events (for `measurement-plan`):
`form_start`, `generate_lead` (submit, with tier), `click_whatsapp`,
`brochure_download`, `click_to_call`, `event_added_to_calendar`; and
the CRM's qualified-lead import as the offline conversion, matched on
the normalised phone number and sent only with consent.

## Compliance and client approval
- Claims needing the client's named signer: the return line, the
  permit number and any price or payment-plan wording.
- Price display: AED, with VAT status stated where it applies.
- Compliance pack file used: advertising and consumer protection;
  this page makes no claim that it complies with any rule.
Content not allowed on the page, and what stands in its place:
- Countdown that restarts per visitor: not built. Instead the event
  date and time, and a real phase deadline if the sales terms hold
  one.
- "Only 7 units left" (290 unsold): not built. Instead "Available at
  09:00, 11 December: 290 of 360", refreshed from inventory with the
  time.
- "Guaranteed 9% annual return": not published. It goes to the named
  signer through the account manager; the hero carries price, sizes
  and handover.
- Passport or Emirates ID upload: not asked; the developer's
  reservation system collects it.
- Brochure and prices behind the form: changed. Price band, sizes,
  payment plan and floor-plan preview are open; only the full
  brochure sits behind the form.
- Pop-up on load: not built; none in the first 30 seconds.
- 18 MB autoplay video: changed to a poster under 150 KB, tap to
  play, an 8 MB cap.
- "Translate the English": changed. Arabic is written for Arabic
  readers, with the same facts.

## Launch and test plan
- No A/B test: 1,500 or so visits a day for 3 weeks, and a one-time
  event date, are too thin to read a test.
- Week 1 (to 18 Dec): copy, Arabic, form and permit approved; build;
  events checked in both languages.
- Week 2 (to 25 Dec): release by the client's authorised user; low
  spend; read form starts, errors, load speed; fix defects.
- Week 3 (to 1 Jan): full spend; daily check of callbacks against the
  tier promises; unsold count refreshed each morning.
- After the event: attendance and qualified registrants per AED go in
  the report; no result is promised in advance.

## Open items
| Item | Owner | Due |
|---|---|---|
| Return wording decision | signer via account manager | 2026-12-15 |
| Permit number | signer | 2026-12-15 |
| Unsold count feed | Nakhla sales | 2026-12-16 |

## Hand-off
`copywriter` writes both languages; `arabic-editor` reviews Arabic;
`web-developer` builds and checks speed; `marketing-analyst` checks
events; `ppc-specialist` aligns ads.
