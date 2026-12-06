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
- Client approval: Dr Reem, medical director, 2026-12-03, in the copy
  thread (copy only; gallery not approved)
- Release: Faisal, operations manager of the clinic, 2026-12-05, level 1

## Summary
- Staging URL and live URL: staging https://staging.sahaab.example/laser/
  (password, noindex); live https://sahaab.example/laser/ (current).
- Build reference: commit a41c9e0, 2026-12-04.
- Pages and languages: /laser/ (lang en, dir ltr) and /ar/laser/
  (lang ar, dir rtl).

## Inputs used
- Spec v2 of 2026-12-01; copy v3 in English and Arabic; design v2.
- Gaps: no Arabic form error text (copywriter supplied 2026-12-03);
  design had a before-and-after strip, removed until the claim has
  the regulator's approval; Faisal confirmed.

## Stack and reason
- Platform and version: WordPress 7.1.5, custom page template in a
  child theme, no page builder on this page.
- Why this choice: staff edit text weekly and the site already runs
  WordPress.
- Yearly upkeep for the client: AED 0 added; no new plugin.

## Performance
- Budget: HTML 30 KB, CSS 30 KB, JavaScript 100 KB, hero 100 KB, fonts
  60 KB, third-party requests 5, total 500 KB.
- Lab result (throttled mobile, 2026-12-04): LCP 2.1 s, blocking time
  low, CLS 0.02, weight 372 KB, 24 requests. Hero 58 KB AVIF with JPEG
  fallback; one Arabic and Latin font pair, two weights, 54 KB.
- Field data: Not known: new URL; read after 28 days of traffic.

## Accessibility and language
- Automated scan: no failures in the six common categories; keyboard,
  200% zoom and VoiceOver passes on the form.
- hreflang en, ar, x-default to /laser/, reciprocal; Western digits in
  prices and phones, agreed with Faisal.

## Form and leads
- Fields: name, mobile, body area, preferred time. Hidden: UTMs, gclid,
  fbclid, landing_url, language, event_id.
- Phone: accepts 05x, +9715x, 009715x; stored as +9715xxxxxxxx.
- Spam: honeypot, 3-second check, 5 per hour per IP, Turnstile after
  two failed checks.
- Destination: shared mailbox and a sheet via the server; WhatsApp
  notice to Faisal; failures queued and retried.
- Thank-you: inline message, reply within 2 working hours, WhatsApp
  button; generate_lead fires once on server acceptance.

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
- Container ID and version: GTM version "laser-lp v7 2026-12-04".

## Experiment hooks
- Not applicable: no `experiment-plan` yet; `data-test` attributes on
  the hero button and form are in place.

## Search basics
- noindex while ads run; canonical to itself; excluded from the
  sitemap; no schema on this page.

## Restore point and rollback
- Restore point: host snapshot 2026-12-04 21:10 and a theme copy.
- Rollback: unpublish the page and restore the snapshot; 10 minutes.

## Maintenance
- Owners: domain and hosting the clinic; tags and analytics the agency
  with client admin access; domain renews 2027-03-02; certificate
  renews itself. Hand-over notes in English attached.
- Standing release (maintenance mandate): None; Tier 1 fixes are
  prepared for a person's release.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Before-and-after strip held for approval | Dr Reem | Not known: |
| No CRM, leads depend on one mailbox (risk) | `account-manager` | 2026-12-12 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `ppc-specialist` | point ads at the URL once released | 2026-12-05 |
| `seo-specialist` | check noindex and the sitemap | 2026-12-08 |
| `cro-specialist` | plan a hero test using the hooks | 2026-12-12 |
| `marketing-analyst` | confirm events reach analytics | 2026-12-07 |
