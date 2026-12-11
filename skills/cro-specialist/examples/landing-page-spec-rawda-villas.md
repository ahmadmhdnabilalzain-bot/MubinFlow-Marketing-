# Landing page requirements (`landing-page-spec`): launch registration

- Client: Rawda Developments (fictional); project Rawda Villas
- Version: v1, 2027-01-11
- Author: `cro-specialist`
- Status: in review
- Built from: `marketing-strategy` v1, `measurement-plan` v1
- Sign-off: `performance-lead`: Not known: awaiting review
- Client approval: Not known: the named signer has not yet answered on
  the rental line, the prize offer or the permit number
- Release: Not known: the client's authorised user releases the launch

All figures below are invented for this example. Same pattern as the
[forms playbook](../playbooks/forms-and-lead-flows.md).

## Purpose
- Offer: registration for the launch event on Saturday 20 February
  2027, 180 villas, 3 to 5 bedrooms, from AED 1.9 million to AED 5.2
  million.
- Audience: buyers and investors in the UAE, Saudi Arabia and Oman;
  78% on phones; about 22% search in Arabic.
- Main action: "Register for the launch", type form.
- Secondary: "Chat on WhatsApp", type whatsapp.
- Money: AED 220,000 across Meta, Google Search and TikTok.
- Capacity: the sales team can call back 150 registrants a week.
  Registrations wanted: 1,200 in four weeks (300 a week, 2 times
  capacity), so registrations are tiered, not all called.
- Success measure: qualified registrants per AED and event
  attendance; raw registrations are reported but do not decide.
- Method: write capacity first (callbacks a week), divide the target
  by the weeks, and name the multiple; the multiple sets the tiers.

## Message match
- Ad promises copied exactly (final text from `ppc-specialist`):
  - English: "3 to 5 bedroom villas in Sharjah. Launch event 20
    February."
  - Arabic (draft for the arabic-editor): "فلل من 3 إلى 5 غرف نوم في
    الشارقة. حفل الإطلاق في 20 فبراير."
    (gloss: Villas of three to five bedrooms in Sharjah. Launch event
    on 20 February.)
- Separate Arabic and English pages, each linked from its own ads.
- Method: the first screen repeats the ad's three facts (type, place,
  date) in the same words.

## Page structure
Section 1: First screen. Visitor question: "What is it, what does it
cost, can I get in?" Owner: `copywriter`.

Section 2: Price and plan. Price band by villa type, plot sizes,
payment plan in three steps, handover quarter. Open, no form. Owner:
Rawda signer for figures.

Section 3: Floor plans. One preview per type as an image under 60 KB;
"Full brochure and price list" opens the form. Owner: `graphic-designer`.

Section 4: The place. Map link, distance to the airport by car, 4
facts of up to 15 words. No invented lifestyle claims.

Section 5: The developer. Past handovers with year and name; only
those the signer confirms. Owner: signer.

Section 6: The event. Date, time, place, what happens, the unsold
count with its time stamp, and seats left from the event list.

Section 7: Register. The form below, plus the WhatsApp button.

Section 8: Footer. Permit number as instructed, company name, privacy
notice, languages, address.

## First screen
- English headline (10 words): "3 to 5 bedroom villas in Sharjah, from
  AED 1.9 million".
- English support line (14 words): "Register for the launch on Saturday
  20 February and see the full price list."
- English button: "Register for the launch". Second button: "Chat on
  WhatsApp".
- Arabic headline (draft for the arabic-editor): "فلل من 3 إلى 5 غرف
  نوم في الشارقة، من 1.9 مليون درهم" (gloss: Three to five bedroom
  villas in Sharjah, from 1.9 million dirhams).
- Arabic support line: "سجّل لحضور الإطلاق يوم السبت 20 فبراير
  واطّلع على قائمة الأسعار كاملة." (gloss: Register for the launch on
  Saturday 20 February and see the full price list.)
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
| Seats left | section 6 | event list | Not known: |
| Developer address, phone | footer | the client | Not known: |

## Form and contact route
First form, name and mobile on screen one:
- Full name: required, one field.
- Mobile: required; country list with +971 default, +966 and +968
  accepted; stored in one format.
- Preferred language or channel: required; WhatsApp, call or email;
  Arabic or English.
- Email: optional.
- Budget range: optional, one list: under AED 2 m, 2 to 3 m, 3 to 4 m,
  over 4 m.

- One unticked consent box per channel used, text: "I agree to be
  contacted by WhatsApp / phone / email about Rawda Villas." and a
  link to the privacy notice.
- Not asked: marital status, salary, employer, nationality, passport,
  Emirates ID, any upload.
- After submit: thank-you with the event details and "A consultant will
  WhatsApp you within one working day"; an instant WhatsApp
  confirmation goes to those who ticked WhatsApp.
- Tiers (set from budget and timeline in the CRM): A within 4 hours,
  up to 70 a week; B within 24 hours, up to 80; C message and
  brochure only. 70 + 80 = 150, the weekly capacity. The promise
  stays true for every tier.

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
- Claims needing the client's named signer: the rental line, the
  prize offer, the permit number and any price or payment-plan
  wording.
- Price display: AED, with VAT status stated where it applies.
- Compliance pack file used: advertising and consumer protection;
  this page makes no claim that it complies with any rule.
Content not allowed on the page, and what stands in its place:
- "37 people are viewing this villa now" with no live count: not
  built. Instead seats left from the event list, with the time.
- "Only 12 villas left" (163 unsold): not built. Instead "Available at
  09:00, 25 January: 163 of 180", refreshed from inventory with the
  time.
- "Guaranteed 8% rental income for 5 years": not published. It goes to
  the named signer through the account manager; the hero carries
  price, sizes and handover.
- "Register and win a year of service charges": not built. A prize
  offer needs the signer and counsel; the page carries facts.
- Marital status, salary and employer on the first form: not asked.
  Budget range and timeline qualify; the reservation system collects
  the rest.
- Brochure and prices behind the form: changed. Price band, plot
  sizes, payment plan and floor-plan preview are open; only the full
  brochure sits behind the form.
- 12 MB autoplay video with sound: changed to a poster under 150 KB,
  tap to play, an 8 MB cap.
- "Run the English through a translation tool": changed. Arabic is
  written for Arabic readers, with the same facts.

## Launch and test plan
- No A/B test: about 1,000 visits a day for 4 weeks, and a one-time
  event date, are too thin to read a test.
- Week 1 (to 22 Jan): copy, Arabic, form and permit approved; build;
  events checked in both languages.
- Week 2 (to 29 Jan): release by the client's authorised user; low
  spend; read form starts, errors, load speed; fix defects.
- Weeks 3 and 4 (to 19 Feb): full spend; daily check of callbacks
  against the tier promises; unsold count refreshed each morning.
- After the event: attendance and qualified registrants per AED go in
  the report; no result is promised in advance.

## Open items
| Item | Owner | Due |
|---|---|---|
| Rental wording decision | signer via account manager | 2027-01-15 |
| Prize offer decision | signer and counsel | 2027-01-15 |
| Permit number | signer | 2027-01-15 |
| Unsold count feed | Rawda sales | 2027-01-18 |

## Hand-off
`copywriter` writes both languages; `arabic-editor` reviews Arabic;
`web-developer` builds and checks speed; `marketing-analyst` checks
events; `ppc-specialist` aligns ads.
