# Example: landing-page-build, Sahaab Skin Clinic

Fictional client from the fixture list. Numbers are invented for the
example.

```
# Landing page build (`landing-page-build`)

- Client: Sahaab Skin Clinic (fictional)
- Version: v1, 2026-12-04
- Author: `web-developer`
- Status: in review
- Built from: `landing-page-spec` v2, `copy-deliverable` v3,
  `design-deliverable` v2, `measurement-plan` v1
- Reviews: `cro-specialist`: agree, 2026-12-04
- Sign-off: pending, `operations-manager`
- Client approval: Dr Reem, medical director, 2026-12-03, in the
  copy-deliverable thread (copy only; gallery not approved)
- Release: pending; level 1, a person releases

## 1. Summary
- Page URL: staging https://staging.sahaab.example/laser/ (auth,
  noindex); live https://sahaab.example/laser/ (not yet live).
- Spec: landing-page-spec v2, 2026-12-01; copy-deliverable v3 (en, ar,
  approved by Dr Reem 2026-12-03); design-deliverable v2.
- Build: 2026-12-04, web-developer, commit a41c9e0.

## 2. Inputs used
- measurement-plan v1 (events: view_service,
  generate_lead, click_whatsapp, click_to_call).
- Gaps found: no Arabic form error text (copywriter supplied
  2026-12-03); design had a before-and-after strip, removed because
  the claim approval is pending with the regulator; Faisal confirmed.

## 3. Stack and reason
- WordPress 7.1.5 on the clinic's existing host, custom page template
  in a child theme, no page builder on this page. Reason: the clinic
  staff edit text weekly and the site already runs WordPress.
- Upkeep: existing plan; no new plugin. Cost: none added.

## 4. Performance
- Budget: HTML 30 KB, CSS 30 KB, JS 100 KB, hero 100 KB, fonts 60 KB,
  third-party requests 5, total 500 KB.
- Measured (throttled mobile, 2026-12-04): LCP 2.1 s, blocking time
  low, CLS 0.02, weight 372 KB, 24 requests. Hero 58 KB AVIF with JPEG
  fallback; one Arabic and Latin font pair, two weights, subset to
  54 KB (inside the 60 KB budget).
- Field: not yet (new URL).

## 5. Accessibility and language
- Automated scan: no failures in the six common categories; keyboard
  pass; 200% zoom pass; VoiceOver pass on form.
- Languages: /laser/ (lang en, dir ltr) and /ar/laser/ (lang ar,
  dir rtl); hreflang en, ar, x-default to /laser/; reciprocal.
- Numerals: Western digits in prices and phones on both versions, one
  style per page, agreed with Faisal.

## 6. Form and leads
- Fields: name, mobile, area of the body, preferred time. Hidden: UTMs,
  gclid, fbclid, landing_url, language, event_id.
- Phone: accepts 05x, +9715x, 009715x; stored +9715xxxxxxxx.
- Spam: honeypot, 3-second check, 5 per hour per IP, Turnstile
  invisible after two failed checks.
- Destination: shared mailbox (clinic has no CRM) and a sheet via
  server; WhatsApp notification to Faisal's number. Risk noted: no
  CRM; leads depend on one mailbox.
- Thank-you: inline message with response time (within 2 hours in
  working hours) and WhatsApp button; generate_lead fires once on
  server acceptance.

## 7. Tracking
- Consent: banner en/ar; analytics and ad tags wait for choice.
- Events, keyed by the measurement-plan name; trigger; system that
  records it; test method; result:
  - view_service: service page load; analytics; preview and debug
    view; once.
  - generate_lead: server accepts the form; analytics and Google Ads;
    test lead on staging; once, no repeat on reload.
  - click_whatsapp: tap on the chat link; analytics; preview; once.
  - click_to_call: tap on the tel link; analytics; preview; once.
  All tested on iPhone, Android, desktop, both languages; log in the
  qa-report.
- Server-side: not used; browser events only; revisit after 4 weeks.
- Container GTM version "laser-lp v7 2026-12-04".

## 8. Search basics
- noindex while ads run; canonical to itself; sitemap excludes it.

## 9. Restore point and rollback
- Restore point: host snapshot 2026-12-04 21:10, plus theme copy.
- Rollback: unpublish the page and restore the snapshot; 10 minutes.
- Proposed release slot: 2026-12-05 22:30 Dubai, made by a person.

## 10. Maintenance
- Notes linked (en); owners: domain (clinic, registrar account), hosting
  (clinic), tags and analytics (agency, client admin access).
- Domain renews 2027-03-02; certificate auto-renews.
- No maintenance mandate yet; Tier 1 fixes are prepared for release.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Before-and-after strip held until approval | Dr Reem | open |
| No CRM: leads depend on one mailbox (risk) | account-manager | 12-12 |
| Operations-manager sign-off after QA | operations-manager | 12-05 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| operations-manager | sign off the build and QA report | 12-05 |
| ppc-specialist | point ads at the URL once a person releases | 12-05 |
```
