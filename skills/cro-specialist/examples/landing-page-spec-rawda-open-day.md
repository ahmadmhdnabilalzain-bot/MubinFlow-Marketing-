# Landing page requirements (`landing-page-spec`): open-day registration

- Client: Rawda Education (fictional); school Rawda Academy
- Version: v1, 2027-01-11
- Author: `cro-specialist`
- Status: in review
- Built from: `marketing-strategy` v1, `measurement-plan` v1
- Sign-off: `performance-lead`: Not known: awaiting review
- Client approval: Not known: the named signer has not yet answered on
  the scholarship line, the prize offer or the approval number
- Release: Not known: the client's authorised user releases the launch

All figures below are invented for this example. Same pattern as the
[forms playbook](../playbooks/forms-and-lead-flows.md).

## Purpose
- Offer: registration for the open day on Saturday 20 February
  2027, 180 places, years 1 to 9, fees from AED 28,000 to AED 52,000
  a year.
- Audience: parents in the UAE;
  78% on phones; about 22% search in Arabic.
- Main action: "Register for the open day", type form.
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
  - English: "British curriculum, years 1 to 9, in Sharjah. Open
    day 20 February."
  - Arabic (draft for the arabic-editor): "منهج بريطاني من الصف 1
    إلى 9 في الشارقة. اليوم المفتوح في 20 فبراير."
    (gloss: British curriculum, years one to nine, in Sharjah. Open
    day on 20 February.)
- Separate Arabic and English pages, each linked from its own ads.
- Method: the first screen repeats the ad's three facts (type, place,
  date) in the same words.

## Page structure
Section 1: First screen. Visitor question: "What is it, what does it
cost, can I get in?" Owner: `copywriter`.

Section 2: Fees and plan. Fee band by year group, payment
terms in three steps, first term start. Open, no form. Owner:
Rawda signer for figures.

Section 3: Campus plan. One preview as an image under 60 KB;
"Full prospectus and fee list" opens the form. Owner: `graphic-designer`.

Section 4: The place. Map link, bus routes and drive time, 4
facts of up to 15 words. No invented lifestyle claims.

Section 5: The school. Past results with year and name; only
those the signer confirms. Owner: signer.

Section 6: The event. Date, time, place, what happens, the places-open
count with its time stamp, and seats left from the event list.

Section 7: Register. The form below, plus the WhatsApp button.

Section 8: Footer. Approval number as instructed, school name, privacy
notice, languages, address.

## First screen
- English headline (13 words): "British curriculum in Sharjah, years 1 to 9,
  from AED 28,000 a year".
- English support line (15 words): "Register for the open day on Saturday
  20 February and see the full fee list."
- English button: "Register for the open day". Second button: "Chat on
  WhatsApp".
- Arabic headline (draft for the arabic-editor): "منهج بريطاني في
  الشارقة من الصف 1 إلى 9، من 28 ألف درهم" (gloss: British curriculum
  in Sharjah, years one to nine, from 28 thousand dirhams).
- Arabic support line: "سجّل لحضور اليوم المفتوح يوم السبت 20 فبراير
  واطّلع على قائمة الرسوم كاملة." (gloss: Register for the open day on
  Saturday 20 February and see the full fee list.)
- Arabic button: "سجّل لحضور اليوم المفتوح". Second: "تواصل عبر واتساب".
- Mirrored layout, Arabic right to left; digits, the phone field and
  the currency amount stay left to right inside the line.
- Visible at 360 by 640 CSS px: headline, support line, register
  button, WhatsApp button, the approval line in small print.
- Review: the arabic-editor and the Arabic gate with its Opus second
  check before release; "checked by automated readers" is the
  most the page claims.

## Proof and trust
| Item | Where | Source | Client approval |
|------|-------|--------|-----------------|
| Approval number | first screen, footer | the signer | Not known: |
| Past results | section 5 | the signer | Not known: |
| Places-open count, time-stamped | section 6 | sales inventory | Not known: |
| Seats left | section 6 | event list | Not known: |
| School address, phone | footer | the client | Not known: |

## Form and contact route
First form, name and mobile on screen one:
- Full name: required, one field.
- Mobile: required; country list with +971 default, +966 and +968
  accepted; stored in one format.
- Preferred language or channel: required; WhatsApp, call or email;
  Arabic or English.
- Email: optional.
- Fee budget: optional, one list: under AED 30,000, 30 to 40,000,
  40 to 50,000, over 50,000.

- One unticked consent box per channel used, text: "I agree to be
  contacted by WhatsApp / phone / email about Rawda Academy." and a
  link to the privacy notice.
- Not asked: marital status, salary, employer, nationality, passport,
  Emirates ID, any upload.
- After submit: thank-you with the open-day details and "An admissions adviser
  will
  WhatsApp you within one working day"; an instant WhatsApp
  confirmation goes to those who ticked WhatsApp, sent by the client's
  own system (we send no messages).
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
- Arabic copy source: written in Arabic by the `copywriter`, never a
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
- Claims needing the client's named signer: the scholarship line, the
  prize offer, the approval number and any fee or payment-plan
  wording.
- Price display: AED, with VAT status stated where it applies.
- Compliance pack file used: advertising and consumer protection;
  this page makes no claim that it complies with any rule.
Content not allowed on the page, and what stands in its place:
- "37 parents are viewing this class now" with no live count: not
  built. Instead seats left from the event list, with the time.
- "Only 12 places left" (163 open): not built. Instead "Open at
  09:00, 25 January: 163 of 180", refreshed from admissions with the
  time.
- "Guaranteed place at a top university": not published. It goes to
  the named signer through the account manager; the hero carries
  fees, year groups and term start.
- "Register and win a year of school fees": not built. A prize
  offer needs the signer and counsel; the page carries facts.
- Marital status, salary and employer on the first form: not asked.
  Fee budget and timeline qualify; the admissions system collects
  the rest.
- Prospectus and fees behind the form: changed. Fee band, year
  groups, payment terms and campus plan preview are open; only the
  full prospectus sits behind the form.
- 12 MB autoplay video with sound: changed to a poster under 150 KB,
  tap to play, an 8 MB cap.
- "Run the English through a translation tool": changed. Arabic is
  written for Arabic readers, with the same facts.

## Launch and test plan
- No A/B test: about 1,000 visits a day for 4 weeks, and a one-time
  open-day date, are too thin to read a test.
- Week 1 (to 22 Jan): copy, Arabic, form and approval number approved; build;
  events checked in both languages.
- Week 2 (to 29 Jan): release by the client's authorised user; low
  spend; read form starts, errors, load speed; fix defects.
- Weeks 3 and 4 (to 19 Feb): full spend; the client's team checks
  callbacks against the tier promises daily and refreshes the places-open
  count.
- Ramadan (estimate: about 8 February to 9 March 2027) covers weeks 3
  and 4 and the open day: the signer confirms the event time, and the
  page states it.
- After the event: attendance and qualified registrants per AED go in
  the report; no result is promised in advance.

## Open items
| Item | Owner | Due |
|---|---|---|
| Scholarship wording decision | signer via account manager | 2027-01-15 |
| Prize offer decision | signer and counsel | 2027-01-15 |
| Approval number | signer | 2027-01-15 |
| Places-open feed | Rawda admissions | 2027-01-18 |

## Hand-off
`copywriter` writes both languages; `arabic-editor` reviews Arabic;
`web-developer` builds and checks speed; `marketing-analyst` checks
events; `ppc-specialist` aligns ads.
