# Conversion audit (`cro-audit`)

- Client: Daleel Home Care (fictional)
- Version: v1, 2026-12-06
- Author: `cro-specialist`
- Status: signed off
- Built from: `marketing-strategy` v1, `performance-report` v3,
  `optimisation-plan` v4
- Sign-off: `performance-lead`, 2026-12-07

## Scope
- Business: home maintenance, Abu Dhabi and Al Ain (fictional client);
  model: local services, leads by form, WhatsApp and phone.
- Page or funnel: `daleelhome.example/ac-repair` and its quote form.
- Macro conversion: a booked job, average AED 290; target AED 45 or
  less per booked job.
- Data window: 2026-10-08 to 2026-12-02 (8 weeks).
- Inputs used: `marketing-strategy`, `performance-report`, GA4 (page
  views only), 20 session recordings, 14 days of dispatcher log.

## Verdict
- Diagnosis: most value leaks on the phone: 83% of sessions are mobile, and the
  14-field quote form is completed by 13.6% of mobile starters against
  41% on desktop.
- Top three changes: (1) fix the phone field and cut the form to 5
  fields (`web-developer`); (2) put WhatsApp and call on the first
  screen (`web-developer`, `graphic-designer`); (3) match the headline
  to the ad (`copywriter`).
- Cannot judge yet: how many bookings come by call and WhatsApp
  straight from the page; neither is counted. Found by call tracking
  and the dispatcher log.
- Test feasible: no. Detecting a 30% relative gain on the 13.6%
  completion rate (to 17.7%) at 5% significance and 80% power needs
  about 1,240 mobile starts per arm, 2,480 for two arms; the page gets
  about 138 a week, so 18 weeks.
- Cost of doing nothing: at 138 mobile starts a week and a 13.6%
  completion rate, lifting completion to 25% would add about 16 quote
  requests a week [judgment on the target; arithmetic from the
  figures]; a booked job earns at most AED 122 of margin, so about
  AED 900 a week (gross margin, an upper bound: the fixture gives no
  contribution).

## Measurement state
- Tracked: page views only.
- Not tracked: form starts, errors,
  submits, `tel:` taps, WhatsApp taps, calls from ads.
  Fix and owner: events for starts, submits, taps (`marketing-analyst`
  with `web-developer`); call tracking for the ads (`ppc-specialist`);
  outcome column in the dispatcher sheet (Mariam, dispatcher).
- Data quality checks run: the funnel below was built from a 14-day
  temporary Tag Manager trial and the dispatcher log, so it is
  directional; no duplicate fires found; consent loss not measured.

## Funnel numbers
- Steps and counts:

| Step | Visitors | Step rate | Device | Source |
|------|----------|-----------|--------|--------|
| Sessions | 31,500 | 100% | m 26,145, d 5,355 | all |
| Form starts | 1,260 | 4.0% | m 4.2%, d 2.9% | all |
| Form submits | 214 | 17.0% | m 13.6%, d 41.3% | all |
| Booked jobs | 98 | 46% | not split | dispatcher log |

(m = mobile, d = desktop; rates are of the step before.)

- Biggest drop: mobile start to submit, 955 lost starts. Segment:
  Android mobile, English page, paid search traffic.
- Reliability: every rate above rests on over 100 events except Al Ain
  traffic, which is directional.

## Findings

F1. Phone field rejects valid UAE formats.
- Evidence (B): 6 of 20 recordings show repeated errors after typing
  `+971 50 ...` or a leading `0`; an error message appears only after
  submit.
- Effect: visitors give up at the last field.
- Recommendation: accept spaces, `0`, `+971` and `00971`; validate
  with a phone library; normalise on the server [S47].
- Impact 5, confidence 4, cost 1. Owner `web-developer`; artifact
  `landing-page-build`.

F2. Form has 14 fields on a phone.
- Evidence (A): mobile completion 13.6% against 41.3% on desktop; B:
  11 of 20 recordings stop between fields 6 and 9.
- Context: the average checkout has 11.3 fields [S8]; this is a quote
  request, so it should be much shorter.
- Recommendation: 5 fields (name, phone, service, area, preferred
  time); the dispatcher asks the rest on WhatsApp.
- Impact 5, confidence 3, cost 2. Owner `web-developer`, copy from
  `copywriter`; artifact `landing-page-build`. Lead quality guard:
  share of submits that become booked jobs (46% now).

F3. No WhatsApp or call button on the first mobile screen.
- Evidence (B): taps on the header logo and phone icon image in
  recordings; the number is text without a `tel:` link.
- Recommendation: sticky bar with call and WhatsApp (`wa.me` link,
  prefilled "Hi, I need AC repair in Abu Dhabi") [S45]; 48 px targets
  [S16].
- Impact 5, confidence 3, cost 1. Owner `web-developer`, visuals from
  `graphic-designer`; artifact `landing-page-build`.

F4. Headline does not match the ad.
- Evidence (A): ads say "Same-day AC repair"; page says "Welcome to
  Daleel Home Care". Bounce on this ad group: 71% against 54% on the
  deep service pages.
- Recommendation: headline "Same-day AC repair in Abu Dhabi" with the
  response time and the call to action (see the message match
  framework).
- Impact 4, confidence 4, cost 1. Owner `copywriter`; artifact
  `copy-deliverable`.

F5. Mobile first screen loads slowly.
- Evidence (C): lab test on a throttled phone: LCP about 4.9 s (hero
  image 1.8 MB); no field data (low traffic). Target 2.5 s [S2].
- Impact 3, confidence 3, cost 2. Owner `web-developer`; artifact
  `landing-page-build`.

F6. Proof is missing from the first screen and Abu Dhabi and Al Ain
are mixed.
- Evidence (A): Google rating 4.6 from 540 reviews in Abu Dhabi;
  4.1 from 73 in Al Ain; none shown on the page.
- Recommendation: show the city's own rating and count by location
  with a link [S15]; Arabic reviews beside English.
- Impact 3, confidence 3, cost 1. Owner `copywriter`; artifact
  `copy-deliverable`.

F7. No price range or VAT statement.
- Evidence (B): 5 of 14 chat transcripts ask "how much" first.
- Recommendation: "Call-out from AED 99 incl. VAT" (the agency's
  working rule is to show the final payable price [judgment]); client
  to confirm the real figure. Impact 3, confidence 3, cost 1. Owner
  `copywriter`; artifact `copy-deliverable`.

## What works
- Elements to protect: the clear service list, the 24-hour promise
  (credible, visible in the footer) and the Google Business Profile
  link; evidence: the deep service pages bounce at 54%.

## UAE and bilingual checks
- Arabic page: absent (fail). Language switch: absent (fail).
- Phone and WhatsApp: number is text only (fail).
- Payment methods: not stated (fail); cash and card on completion.
- VAT display: missing (fail). Licence and address: footer only
  (partial). Urdu or Hindi questions arrive by WhatsApp; the
  dispatcher answers them.

## Plan
- Fix now, without a test: tracking events, F1, F3, F4 and F6 and F7
  copy; each is a defect or a missing fact, low risk, reversible.
- Tests: none now; revisit when traffic allows
  ([low-traffic playbook](../playbooks/low-traffic-pages.md)).
- Research still needed: 20 more recordings after the form cut; five
  user tests on the Arabic page, 3 days.
- Next 30 days: week 1 tracking and F1, F3, F4; week 2 F2 form cut,
  F6, F7; weeks 3 and 4 Arabic page (`landing-page-spec`), speed
  fixes F5.
- Measure: before and after on form completion, taps, bookings; four
  full weeks, same ad groups, no budget change; compare with the
  Al Ain page as a rough control; roll back if the weekly rate stays
  below the lowest of the last 8 weekly rates for two weeks.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Agree a call tracking number trial (spend) | `performance-lead` | week 1 |
| Confirm the call-out price before copy is written | Khalid | week 1 |
| Outcome column in the dispatcher sheet | Mariam | week 1 |
| Pre-handoff checklist: pass, tracking gap noted | `cro-specialist` | done |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | tracking events, F1, F3, F5, Arabic page | week 1-3 |
| `copywriter` | headline F4, proof F6, price line F7 | week 2 |
| `graphic-designer` | WhatsApp and call bar, first-screen image | week 2 |
| `ppc-specialist` | call tracking for the ads; ad-to-page match | week 2 |
