# Checklist: tracking audit before spend

Verified: 2026-12-13. Run it after access is granted and before the first
paid click, and again after any site, tag, consent or form change. Every
item passes or fails on evidence you can attach: a screenshot of the
platform's own diagnostic, a test record, a dated export. A failed item
is written into the `access-checklist` or the baseline note with an
owner and a date. Set-up steps: [Google](../frameworks/setup-google.md),
[Meta](../frameworks/setup-meta.md),
[other platforms](../frameworks/setup-other-platforms.md),
[domain and email](../frameworks/setup-domain-email.md). Event design,
windows and uploads: performance-lead `conversion-setup-by-platform`.

## A. The ground

- [ ] Every property is owned by the client entity (user list shows the
  client owner, two administrators, no former agency). Evidence: user
  list export per platform.
- [ ] Time zone and currency match across Ads, GA4, the shop and the
  CRM (AED, Asia/Dubai). Evidence: settings screens.
- [ ] One install route per tag: the page source shows one container
  and one pixel per platform. Evidence: tag assistant or helper view.
- [ ] Domain verified on the platforms that need it (Meta, Search
  Console). Evidence: the verified-domain screen.

## B. The events

- [ ] A list of outcomes exists: each has a name, an owner, a value or a
  stated "no value", and a source (tag, server, import). Evidence: the
  event table.
- [ ] Each outcome fires once on a live test: one form, one booking, one
  order, one call, one WhatsApp click. Evidence: platform diagnostic
  view per event after a test run.
- [ ] Value and currency pass as numbers in AED on purchases, tax basis
  agreed with the client. Evidence: test order against the platform's
  value.
- [ ] The optimisation event is the deepest event with enough volume
  (rule of thumb: at least 30 a month per ad set or campaign
  [judgment]); if not, a proxy is named and dated.
- [ ] Thank-you page, pop-up or pay link outside the main domain is
  covered (cross-domain or a redirect). Evidence: test across it.

## C. Click and customer data

- [ ] Auto-tagging is on in Ads and the click ID survives the landing
  page, the form and the CRM field. Evidence: a test lead shows the
  GCLID in the CRM record.
- [ ] Enhanced conversions: on, one method chosen, the diagnostics
  report shows no data-quality error. Evidence: the report.
- [ ] Meta: browser and server events share an event ID and name;
  deduplicated count equals one per action. Evidence: Test events view.
- [ ] Customer data is hashed with SHA-256 after trimming and lowercase;
  the client IP and user agent are sent unhashed on server events.
  Evidence: a sample payload with the values redacted.
- [ ] TikTok and Snapchat: pixel and server events carry one shared ID
  per conversion; no placeholder or constant. Evidence: payload sample.
- [ ] LinkedIn Insight Tag status is Active and the tag is not on pages
  that collect sensitive data. Evidence: status screen.

## D. Consent and privacy

- [ ] A consent banner exists and tags respect it: in a test session
  with consent denied, no tag loads before a yes (basic mode, the
  default). Advanced mode (cookieless pings) only once the client's
  lawyer has accepted it in writing. Evidence: network and cookie view.
- [ ] Consent defaults are set before tags load. Evidence: the tag
  order in the container.
- [ ] The privacy notice names the tools and the purposes in the
  languages of the site. Rules: compliance pack,
  [cookies and tracking](../../compliance/cookies-and-tracking.md).

## E. Offline, calls, chats

- [ ] Call tracking numbers show on the site and each call from a test
  lands as an event or a log row.
- [ ] A WhatsApp click is an event, and the chat itself is matched in
  the CRM where the platform allows it.
- [ ] If sales close offline, a named person uploads results on a stated
  day, by the current route (Data Manager for Google; the dataset for
  Meta). Evidence: the first uploaded row accepted.

## F. Reconcile

- [ ] Five test conversions agree across the client's own record, GA4
  and each ad platform within the stated tolerance (judgment: exact for
  five; for volume, within 10 per cent after a week of live data).
- [ ] UTM rules are written and a test link shows the campaign in GA4.
  Rules: measurement pack,
  [UTM convention](../../measurement/utm-convention.md).
- [ ] The result is written as dated lines: passed, failed, waived by
  whom and why. A waived item has a date to revisit.

## Gate

The audit passes when sections A, B and C show no unwaived failure and
D has a banner that works. E and F gaps are allowed only with the date
the gap closes written into the plan. Anything else: the first paid
click waits (one line to the account manager, with the failed items).
