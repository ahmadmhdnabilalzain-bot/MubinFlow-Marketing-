# Conversion audit (`cro-audit`)

- Client: Daleel Home Care (fictional)
- Version: v1, 2026-12-06
- Author: `cro-specialist`
- Status: signed off
- Built from: `marketing-strategy` v1, `performance-report` v3,
  `optimisation-plan` v4
- Sign-off: `performance-lead`, 2026-12-07

## Scope
- Business: home maintenance, Abu Dhabi and Al Ain (fictional client).
- Model: lead.
- Page or funnel: `daleelhome.example/ac-repair` and its quote form.
- Macro conversion: a booked job, valued AED 290 on average.
- Target cost per macro conversion: AED 45.
- Data window: 2026-10-08 to 2026-12-02.
- Inputs used: `marketing-strategy`, `performance-report`, GA4 (page
  views only), 20 session recordings, 14 days of dispatcher log.

## Verdict
- Diagnosis: most value leaks on the phone: 83% of sessions are mobile,
  and the 14-field quote form is completed by 13.6% of mobile starters
  against 41% on desktop.
- Top three changes: (1) fix the phone field and cut the form to 5
  fields (`web-developer`); (2) put WhatsApp and call on the first
  screen (`web-developer`, `graphic-designer`); (3) match the headline
  to the ad (`copywriter`).
- Cannot judge yet: how many bookings come by call and WhatsApp straight
  from the page; neither is counted. Found by call tracking and the
  dispatcher log.
- Test feasible: no. Detecting a 30% relative gain on the 13.6%
  completion rate (to 17.7%) at 5% significance and 80% power needs
  about 1,240 mobile starts per arm, 2,480 for two arms; the page gets
  about 138 a week, so 18 weeks.
- Cost of doing nothing: at 138 mobile starts a week and 13.6%
  completion, lifting completion to 25% would add about 16 quote
  requests a week [judgment on the target; arithmetic from the
  figures]; a booked job earns at most AED 122 of margin, so about
  AED 900 a week (gross margin, an upper bound: the fixture gives no
  contribution).

## Measurement state
- Tracked: page views only.
- Not tracked:

| Item | Fix | Owner |
|------|-----|-------|
| Form starts, errors, submits | events | `web-developer` |
| `tel:` taps and WhatsApp taps | click events | `web-developer` |
| Calls from ads | call tracking | `ppc-specialist` |
| Outcome of each lead | outcome column | Mariam (dispatcher) |

- Data quality checks run: the funnel below was built from a 14-day
  temporary Tag Manager trial and the dispatcher log, so it is
  directional; no duplicate fires found; consent loss not measured.

## Funnel numbers
- Steps and counts:

| Step | Visitors | Step rate | Mobile | Desktop | Source |
|------|----------|-----------|--------|---------|--------|
| Sessions | 31,500 | 100% | 83% | 17% | GA4 |
| Form starts | 1,260 | 4.0% | 4.2% | 2.9% | trial |
| Form submits | 214 | 17.0% | 13.6% | 41.3% | trial |
| Booked jobs | 98 | 46% | not known | not known | log |

- Biggest drop: mobile start to submit, 955 lost starts. Segment:
  Android mobile, English page, paid search traffic.
- Reliability: every rate above rests on over 100 events except Al Ain
  traffic, which is directional. Booked jobs are not split by device:
  Not known, found by adding the device to the dispatcher sheet.

## Findings

F1. Phone field rejects valid UAE formats.
- Problem: the quote form rejects numbers typed with `+971` or `0`.
- Evidence (B): 6 of 20 recordings show repeated errors after typing
  `+971 50 ...` or a leading `0`; an error appears only after submit.
- Effect: visitors give up at the last field.
- Recommendation: accept spaces, `0`, `+971` and `00971`; validate with
  a phone library; normalise on the server [S47].
- Impact 5 (last field on the largest segment), confidence 4 (6 of 20
  recordings), cost 1 (half a day). Owner `web-developer`; artifact
  `landing-page-build`.

F2. Form has 14 fields on a phone.
- Problem: mobile completion is far below desktop.
- Evidence (A): mobile completion 13.6% against 41.3% on desktop; (B) 11
  of 20 recordings stop between fields 6 and 9. The average checkout has
  11.3 fields [S8]; a quote request should be much shorter.
- Effect: visitors abandon between fields 6 and 9.
- Recommendation: 5 fields (name, phone, service, area, preferred time);
  the dispatcher asks the rest on WhatsApp.
- Impact 5 (955 lost starts), confidence 3 (one cause among two), cost 2
  (two days). Owner `web-developer`, copy from `copywriter`; artifact
  `landing-page-build`.

F3. No WhatsApp or call button on the first mobile screen.
- Problem: the number is plain text and no chat button is visible.
- Evidence (B): recordings show taps on the logo and phone icon image;
  the number has no `tel:` link.
- Effect: visitors who would call or message cannot, and leave.
- Recommendation: sticky bar with call and WhatsApp (`wa.me` link,
  prefilled "Hi, I need AC repair in Abu Dhabi") [S45]; 48 px targets
  [S16].
- Impact 5 (phone and chat are the main routes), confidence 3 (taps seen,
  effect not counted), cost 1 (one day). Owner `web-developer`, visuals
  from `graphic-designer`; artifact `landing-page-build`.

F4. Headline does not match the ad.
- Problem: ads say "Same-day AC repair"; the page says "Welcome to
  Daleel Home Care".
- Evidence (A): bounce on this ad group is 71% against 54% on the deep
  service pages.
- Effect: visitors do not see the promise they clicked and leave.
- Recommendation: headline "Same-day AC repair in Abu Dhabi" with the
  response time and the call to action.
- Impact 4 (all paid visitors see it), confidence 4 (17-point bounce
  gap), cost 1 (one hour). Owner `copywriter`; artifact
  `copy-deliverable`.

F5. Mobile first screen loads slowly.
- Problem: LCP is about 4.9 s in a lab test with a 1.8 MB hero image.
- Evidence (C): lab test on a throttled phone; no field data because
  traffic is low. Target 2.5 s [S2].
- Effect: visitors wait before they see the headline and buttons.
- Recommendation: compress and size the hero image and defer third-party
  scripts to bring mobile LCP to 2.5 s.
- Impact 3 (effect size unknown), confidence 3 (lab only), cost 2 (two
  days). Owner `web-developer`; artifact `landing-page-build`.

F6. Proof is missing from the first screen, and the cities are mixed.
- Problem: no rating on the page; Abu Dhabi and Al Ain share one page.
- Evidence (A): Google rating 4.6 from 540 reviews in Abu Dhabi and 4.1
  from 73 in Al Ain; neither is shown on the page.
- Effect: visitors cannot see the proof that would reassure them.
- Recommendation: show each city's own rating and count with a link
  [S15]; Arabic reviews beside English.
- Impact 3 (trust helps every visitor), confidence 3 (published
  evidence), cost 1 (half a day). Owner `copywriter`; artifact
  `copy-deliverable`.

F7. No price range or VAT statement.
- Problem: visitors cannot see what a call-out costs.
- Evidence (B): 5 of 14 chat transcripts ask "how much" first.
- Effect: price-sensitive visitors ask or leave.
- Recommendation: "Call-out from AED 99 incl. VAT" (the agency's working
  rule is to show the final payable price [judgment]); the client
  confirms the real figure.
- Impact 3 (5 of 14 ask), confidence 3 (transcripts only), cost 1 (one
  line). Owner `copywriter`; artifact `copy-deliverable`.

## What works

| Element | Evidence |
|---------|----------|
| Clear service list | deep service pages bounce at 54% |
| 24-hour promise in the footer | 9 of 14 chat transcripts cite it |
| Google Business Profile link | 4.6 from 540 reviews, Abu Dhabi |

## UAE and bilingual checks

| Check | Result | Reason |
|-------|--------|--------|
| Arabic version | fail | no Arabic page |
| Right-to-left layout | fail | no Arabic page to mirror |
| Language switch | fail | none; Urdu, Hindi users use WhatsApp |
| Phone formats | fail | form rejects `+971` and `0` |
| WhatsApp | fail | number is plain text, no link |
| Payment methods | fail | not stated; cash and card on completion |
| VAT display | fail | price and VAT missing |
| Local trust signals | fail | licence, address in footer only |

## Plan
- Fix now, without a test: tracking events, F1, F3, F4, F6 and F7; each
  is a defect or a missing fact, low risk, reversible.
- Tests: None: the page cannot reach a sample in 8 weeks; revisit when
  traffic allows ([low-traffic playbook](../playbooks/low-traffic-pages.md)).
- Research still needed:

| Method | Sample | Effort in days |
|--------|--------|----------------|
| Recordings after the form cut | 20 sessions | 1 |
| Task-visitor runs on the Arabic page | 5 runs | 1 |

- Next 30 days: week 1 tracking and F1, F3, F4; week 2 F2 form cut, F6,
  F7; weeks 3 and 4 Arabic page (`landing-page-spec`) and F5.
- Measure: form completion, taps and bookings before and after; four
  full weeks, same ad groups, no budget change; the Al Ain page as a
  rough control; guard metric: share of submits that become booked jobs,
  46% now; roll back if the weekly rate stays below the lowest of the
  last 8 weekly rates for two weeks.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Agree a call tracking number trial (spend) | `performance-lead` | 2026-12-14 |
| Confirm the call-out price before copy | Khalid (owner) | 2026-12-14 |
| Add device to the dispatcher sheet | Mariam (dispatcher) | 2026-12-14 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | tracking events, F1, F3, F5, Arabic page | 2026-12-28 |
| `copywriter` | headline F4, proof F6, price line F7 | 2026-12-21 |
| `graphic-designer` | WhatsApp and call bar, first-screen image | 2026-12-21 |
