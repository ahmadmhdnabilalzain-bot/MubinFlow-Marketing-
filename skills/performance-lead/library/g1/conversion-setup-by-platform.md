# Conversion set-up by platform: events, server data, offline upload

Verified: 2026-12-14 (every vendor page below re-read today; LinkedIn lines
stay [unverified]: the Microsoft Learn page did not open). Read when you
must decide what each ad platform
is told, by which route, and how to check it, or when a specialist's
tracking plan needs signing. Account and tag installation steps are in
the client-onboarding pack (`setup-google`, `setup-meta`,
`setup-other-platforms`, `tracking-audit`); event definitions and
de-duplication theory are in the measurement pack
([server-side and dedup](../../../measurement/server-side-and-dedup.md),
[offline events](../../../measurement/offline-events-to-ga4.md)).

Map: the rule (1); route choice (2); Google (3); Meta (4); TikTok (5);
Snapchat (6); LinkedIn (7); values (8); offline upload (9); the
hand-in (10).

## 1. The rule

A bidding system learns from what it is told. Tell it the outcome the
business pays for, once, with the customer data it needs to match the
click, as soon after the click as the business knows. Every setting
below serves one of four: the right event, one copy of it, a match to
the person, speed.
Check first when results are bad: is the optimised event the one the
client counts as a result, and is it counted once?

## 2. Choosing the route

- Browser tag only. Fits a brochure site with one form, a budget under
  about AED 5,000 a month, no developer. Misfit: any account optimising
  to a lead or sale on iOS-heavy traffic, since browser loss is largest
  there [judgment].
- Browser plus server events, de-duplicated. Fits lead-gen and shops
  with a developer or a platform connector. Platforms themselves
  recommend the pairing: Meta calls it a redundant set-up [S5610];
  TikTok recommends Pixel with Events API and de-duplication [S5613].
  Misfit: a site nobody can maintain; a broken server job is worse than
  none, because it sends stale or duplicate events.
- Server only. Fits a client who must control exactly what is shared
  (sensitive categories) and owns the stack [S5612]. Misfit: anything
  that needs on-site behaviour (page views, retargeting pools) fast.
- Offline import. Fits any sale that closes by phone, in a showroom or
  by invoice: car, property, clinic, school. Misfit: low-ticket
  e-commerce, where the on-site purchase is already the result.
Write which route fits this client and why the nearest one does not.

## 3. Google Ads

Current state (read 13 Dec 2026): enhanced conversions for web and for
leads became one setting in April 2026, and Google Ads accepts
user-provided data from website tags, Data Manager and API connections
at once [S5600]. From 15 June 2026, offline conversion import and
enhanced-conversions-for-leads uploads are moving to the Data Manager
API and are blocked in the Google Ads API; tokens idle in January to
June 2026 are not allowlisted for the old route [S5601].

Method 3a, enhanced conversions on the page.
- Rule: turn it on in Goals, Settings, Enhanced conversions; agree the
  customer data terms; choose how data is captured [S5600].
- Capture options: automatic detection (least effort, works for most),
  CSS selectors or JavaScript variables (control), or a code snippet
  that sends formatted data when the tag fires (most consistent)
  [S5600]. They can be combined.
- Minimum data: an email (preferred); or full name plus postal code and
  country; a phone number only together with an email or a name and
  address [S5600].
- Format: trim, lowercase, phone in E.164, strip dots before the
  domain in Gmail addresses, then SHA-256 in hex; or send unhashed and
  let Google hash [S5600].
- Starting point: automatic detection, then read the diagnostics
  report; move to a snippet when it reports missing or mismatched
  fields.
- Depart: when the form has no email (phone-only service business) use
  the snippet and send the phone; if the conversion is imported from
  GA4 goals, enhanced conversions are not supported, so build a Google
  Ads conversion action from the tag instead [S5600].
- Impact appears after about 30 days [S5600]; do not judge earlier.
- Trap: the automatic method reads the page, so a form re-label or a
  pop-up can silently stop it. Re-check after any form change.

Method 3b, offline: enhanced conversions for leads with the GCLID.
- Rule: capture the GCLID (auto-tagging on [S5602]) and the lead's
  email or phone in the form, store both in the CRM, and send the
  later stage (qualified, booked, sold) with its value and time.
- Google reports a median 10 per cent more conversions when first-party
  data is sent beside GCLIDs than with GCLID-only import [S5601]
  (Google's own figure; treat as indicative, not a promise).
- Route: Data Manager (Tools, Data manager) is the fastest set-up and
  accepts GCLID and user data as match keys; a CRM or BigQuery can be
  the data source [S5601][S5603]. Keep the API only for a client with
  an engineering team.
- Choosing: Data Manager fits an agency or a client with a CRM export
  or a BigQuery table; the Data Manager API fits a product with its
  own server; a manual file upload fits fewer than about 20 sales a
  month with someone on the client's side to send it weekly [judgment]. A
  GCLID-only file
  fits when the form captures no customer data (rare; fix the form).
- Trap: the click ID dropped by a redirect, a booking widget on another
  domain or a form that does not carry the hidden field. Test it in the
  audit.

Later changes: a refund, a cancelled booking or a corrected value is a
conversion adjustment, with age limits and a route rule: [conversion
adjustments](../l1/conversion-adjustments.md) [S39000][S39003].

Consent link: where consent mode runs, set the default before tags
load; denied consent changes what Ads can see and model [S5604]
([attribution windows and consent](attribution-windows-consent.md)).

## 4. Meta

- Stages Meta itself sets: assets (pixel or dataset, app, Business Suite,
  server connection, system user); one event sent with the system
  user's token; automated events; enough automated funnel events to
  count as fully onboarded; then raise match quality [S5612].
- De-duplication: send the same `event_id` and `event_name` from the
  browser (`eventID` in the fourth argument of the `fbq` call) and from
  the server; events that share both within 48 hours of the first are
  dropped [S5610]. If the browser and server events differ little, the
  first received is generally kept [S5610].
- Second route: match on `fbp` or `external_id`. It works mainly for a
  browser event followed by a server event, and it does not discard a
  server event if no browser event came in the previous 48 hours
  [S5610]. Use it only where an event ID cannot be shared.
- Customer data: at least one valid user-data field; hash contact data
  with SHA-256 after trimming and lowercase; phone with country code,
  digits only; always send a country; the client IP address is never
  hashed and `client_user_agent` is required for website events
  [S5611]. Send the same set from browser and server [S5611].
- Event match quality: a score for how well events match accounts; raise
  it with more and better identifiers, not with more events
  ([measurement](../../../measurement/server-side-and-dedup.md)).
- Messaging: click-to-WhatsApp results are sent back as messaging events
  with the click ID, so the optimised event can be a qualified chat
  (ppc-specialist `whatsapp-lead-forms`).
- Starting point: partner connector or Tag Manager server container for
  the server leg; direct API only with a developer.
- Choosing: partner connector fits shops on supported platforms and no
  developer; Tag Manager server-side fits a client with a server
  budget (about AED 100 to 400 a month hosting [judgment]); direct
  integration fits a client with its own backend and a need for CRM
  stages.
- Trap: sending the server event with a new random ID. It is then a
  second event, not the same one. Generate the ID once on the page and
  pass it to both.

## 5. TikTok

- Pixel or Events API is a prerequisite for the Web Conversions
  objective; TikTok recommends both together with de-duplication,
  consistent events across both and every match key passed [S5613].
- Starting point: store plugin or Tag Manager for the Pixel, then the
  partner connector for Events API.
- Depart: awareness-only campaigns can run on the Pixel alone.
- Trap: the same event named differently in the Pixel and the API,
  which breaks the pairing. Use one name list.

## 6. Snapchat

- One unique identifier per conversion, the same on the pixel and the
  server event, for the same Pixel ID; per conversion, not per
  session; an order or transaction number is the natural choice [S5614].
- Trap: a template placeholder or `null` as the ID, which makes every
  event "unique" [S5614].

## 7. LinkedIn

- Insight Tag plus conversion rules by URL or event; the server route is
  the Conversions API, which needs a developer app and access approval
  [unverified].
- Choosing: URL rules fit a thank-you page; event-specific rules fit a
  form that does not change the page; offline upload of closed deals
  fits B2B with long cycles (a lead counted on form fill misleads when
  half of leads are students or competitors).

## 8. Values

- Sale: the order value in AED, tax treatment stated once for all
  platforms (agree whether VAT is in).
- Lead: a value is `close rate x average deal margin`. Example: 1 in 8
  leads closes, average margin AED 6,000, so each lead is worth AED 750.
  A qualified lead at 1 in 3 is worth AED 2,000. Send stage values, not
  a flat figure, once the CRM can say which is which.
- No value known: send no value and optimise to count, with the event
  chosen to be a real step; do not invent a number that ranks wrongly.

## 9. Offline upload practice

- Cadence: daily for volume accounts, weekly for slow sales; the
  delay is lost learning. The plan names who sends the export (the client's) and
  who uploads
  (the agent).
- Lag: measure click-to-sale days from the CRM; if the median is over
  the platform's window the sale never appears. Pick the window to fit
  (see attribution windows and consent) and keep one upload per stage.
- Match rate: judge each upload by accepted rows over rows sent; under
  about 60 per cent means the identifiers are missing or mis-formatted
  [judgment].
- Never upload a person with no consent record where the client's
  notice does not cover it (compliance pack, data protection).

## 10. The hand-in

The sign-off line names, per platform: events, route, de-duplication
key, customer data sent, offline cadence and owner, the diagnostic
view checked and its date. Anything missing is a launch-readiness
condition ([launch readiness](../../checklists/launch-readiness.md)).

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
