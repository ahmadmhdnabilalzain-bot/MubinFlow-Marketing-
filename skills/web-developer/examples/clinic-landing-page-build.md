# Built landing page with tracking (`landing-page-build`)

- Client: Sahaab Skin Clinic (fictional)
- Version: v1, 2026-12-04
- Author: `web-developer`
- Status: signed off
- Built from: `landing-page-spec` v2, `copy-deliverable` v3,
  `design-deliverable` v2, `measurement-plan` v1
- Reviews: `cro-specialist`: agree, 2026-12-04; `seo-specialist`: agree,
  2026-12-04
- Sign-off: `operations-manager`, 2026-12-05
- Client approval: Dr Reem, medical director, 2026-12-04, in the review
  thread of the staging page (copy only; gallery not approved)
- Release: Faisal, operations manager of the clinic, 2026-12-05, level 1

## Summary
- Staging URL: https://staging.mubinflow.example/sahaab-laser/ (ours; password,
  noindex).
- Live URL: https://sahaab.example/laser/, not live at hand-over: the
  clinic's own person uploads the zip and follows the guide (4qt).
- Build reference: commit a41c9e0, 2026-12-04.
- Pages and languages: /laser/ (lang en, dir ltr) and /ar/laser/
  (lang ar, dir rtl).

## Inputs used
- Gaps: no Arabic form error text, answered by `copywriter`,
  2026-12-04.
- Gaps: design had a before-and-after strip, removed until the claim
  has the regulator's approval; answered by Faisal, operations manager
  of the clinic, 2026-12-04.

## Stack and reason
- Platform and version: WordPress 7.1.5, custom page template in a
  child theme, no page builder on this page.
- Why this choice: staff edit text weekly and the site already runs
  WordPress.
- Delivery: a zip of the template and media with a guide in English and
  Arabic; questions are answered in the chat.
- Yearly upkeep for the client: AED 0 added; no new plugin.

## Performance
- Budget: HTML 30 KB, CSS 30 KB, JavaScript 100 KB, hero 100 KB, fonts
  60 KB, total 500 KB.
- Budget: third-party requests, 5.
- Lab LCP 2100 ms, CLS 0.02, weight 372 KB, 24 requests; throttled
  mobile profile, 2026-12-04.
- Lab interaction: total blocking time 110 ms.
- Main assets: film poster 58 KB AVIF with a JPEG fallback, the film loaded
  after the first words; fonts, one Arabic
  and Latin pair at two weights, 54 KB in total.
- Field data: Not known: new URL; read the three vitals in Search
  Console after 28 days of traffic.

## Accessibility and language
- Checks run and tools: automated scan (axe DevTools), keyboard pass,
  200% zoom; screen reader check by script
  not run, so UNVERIFIED (a form label could read poorly).
- Defects open: none.
- hreflang en, ar and x-default to /laser/, reciprocal; Western digits
  in prices and phones, agreed with Faisal.

## Form and leads
- Fields: name, to call back; mobile, to reach the person; body area,
  to route to the right doctor; preferred time, to plan the call.
- Hidden fields: utm_source, utm_medium, utm_campaign, gclid, fbclid,
  landing_url, language, event_id.
- Phone format: accepts 05x, +9715x and 009715x; stores +9715xxxxxxxx.
- Spam controls used: honeypot, 3-second check, 5 per hour per IP,
  Turnstile after two failed checks.
- Destination: a shared clinic mailbox and a sheet, through the
  server; owner Faisal, operations manager of the clinic.
- Failure path: submissions are queued and retried; after three
  failures the server emails the clinic's operations manager.
- Thank-you state: an inline message with the reply time (2 working
  hours) and a WhatsApp button.
- Conversion event: generate_lead, fired once when the server accepts
  the form.

## Tracking
- Consent behaviour: banner in English and Arabic; analytics and ad
  tags wait for the visitor's choice.
- Events:

| Event | Trigger | System that records it | Test method | Result |
|-------|---------|------------------------|-------------|--------|
| view_service | service page load | analytics | preview, debug | once |
| generate_lead | server accepts form | analytics, Ads | test lead | once |
| click_whatsapp | tap on chat link | analytics | preview | once |
| click_to_call | tap on tel link | analytics | preview | once |

- Server-side events: Not applicable: browser events only; revisit
  after 4 weeks.
- Container ID: GTM-SAH0001 (fictional).
- Published version name: laser-lp v7 2026-12-04.

## Experiment hooks
- Not applicable: no `experiment-plan` yet; `data-test` attributes on
  the hero button and the form are in place.

## Search basics
- Title: Laser hair removal in Jumeirah | Sahaab Skin Clinic.
- Description: Book a laser hair removal consultation with our
  doctors; reply within two working hours.
- Canonical and robots: canonical to itself; noindex while ads run.
- Sitemap: out.
- Schema: Not applicable: none on this page.

## Restore point and rollback
- Restore point location: a copy of the old theme, sent with the zip.
- Restore point time: 2026-12-04 21:10.
- Rollback steps and time: in the guide: the clinic's person unpublishes the
  page and restores the copy; 10 minutes. We hold no access after delivery.

## Maintenance
- Owners: domain and hosting, `client`; tags and analytics, `client`; CRM,
  Not known: the clinic has none; the `account-manager` proposes one by
  2026-12-12.
- Renewal dates: domain 2027-03-02; certificate Not known: it renews
  itself and the host's certificate page shows the next date.
- Hand-over notes: attached to this build, in English.
- Standing release in force: None. After delivery we keep no watch: help
  is given in the chat and a change is a new order.

## Grade
- Depth: film. A 6 second muted loop of light moving across the clinic's
  own treatment room, generated from the clinic's photograph; no patient, no
  skin. Why: a first laser visit is feared for the room as much as the
  treatment, and seeing it calm lowers that. Poster first, film after.
- Level: weekend.
- Premium: no.
- Authored 3D: none.

## Review loop
- Not applicable: weekend grade, not premium; no scroll films were
  reviewed.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Before-and-after strip held for approval | Dr Reem, medical director | - |
| No CRM, leads depend on one mailbox (risk) | `account-manager` | 2026-12-12 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `ppc-specialist` | point ads at the URL once released | 2026-12-05 |
| `seo-specialist` | check noindex and the sitemap | 2026-12-08 |
| `cro-specialist` | plan a hero test using the hooks | 2026-12-12 |
| `marketing-analyst` | confirm events reach analytics before handover |
2026-12-07 |
