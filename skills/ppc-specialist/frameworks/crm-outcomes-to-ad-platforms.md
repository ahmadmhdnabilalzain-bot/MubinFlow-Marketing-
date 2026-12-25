# Framework: sending CRM outcomes back to ad platforms

Verified: 2026-12-06

Use when the client buys leads and the pixel only counts form fills.
Needs consent for advertising use; see
[consent and privacy](../../measurement/consent-and-privacy.md).

## Why

Platforms optimise for the event they see. A form fill of any quality
looks the same; a booked consultation or a won deal teaches the
algorithm what a good lead is.

## Google

- Offline conversion import keeps the click id (GCLID) for 90 days;
  uploads must fall within that window [c35].
- Enhanced conversions for leads use hashed contact details and have a
  shorter 63-day limit [c35].
- Store gclid on the contact at form submit; upload stage events
  (booked, qualified, won) with value.

## Meta

- Conversions API: send the same event name with an `event_id` to
  deduplicate against the pixel; hash customer parameters; read Event
  Match Quality in Events Manager [c34].
- CRM lead optimisation needs Lead Ads, downstream stage events inside
  28 days, uploads at least daily, and about 200 leads a month for
  useful learning [c54]. Below that volume, send only the final
  stage. [judgment]

## How

1. Choose events: lead, qualified, booked, won. Done when each maps to a
   CRM stage change.
2. Capture ids at the form; store with consent.
3. Send via the platform's native CRM integration, the provider's
   connector or a small scheduled job; log each upload.
4. Reconcile weekly: counts in CRM versus platform.
5. Report the deeper-funnel cost metric (cost per qualified lead) next
   to cost per lead.

## Choosing the event when wins are rare

Marsa Gate (fictional) has 62 wins a month: too few to teach a
platform alone. Send a ladder: lead; qualified (an adviser's call
confirmed budget and timeline); visit booked; won, each with a value
set by the client and an `event_id`. Optimise on the deepest event
that has about 50 or more a week in the platform; below that, optimise
on visit booked and report cost per qualified lead beside cost per
lead [judgment]. Meta wants downstream events within 28 days; keep the
Google click id and import within 90 days (63 for enhanced
conversions for leads) [c35][c54].

## Consent gate for lists and events

Check each contact's stored consent covers advertising use before it
leaves the CRM. A portal lead carries the portal's terms, not ours,
and goes out only if our own form or an adviser's recorded consent
covers it. Of 41,000 past leads, upload only those that pass, hashed
and normalised (trimmed, lower-cased email; phone in E.164), and
log the count. Past portal leads are excluded. Passport and
Emirates ID scans never enter the CRM or ad tools; they stay in the
client's regulated system.

## Data region and minimising

Ask first for the contract or regulator duty that fixes where
data sits. HubSpot lists no UAE region; the UAE options are Salesforce
Hyperforce in the UAE and Zoho's UAE centres [c82][c83][c84].
Store only what the next step needs. No upload or build without the
client's release and an operator build from the spec with test cases.

## Failure modes

- Uploading without consent for advertising use.
- Duplicate events with no `event_id`: inflated numbers [c34].
- Sending won deals after the window closes [c35].

## Pages behind the tags (read 6 to 10 December 2026)
- - [c34]
  <https://developers.facebook.com/documentation/ads-commerce/conversions-api/best-practices>
- [c35] <https://support.google.com/google-ads/answer/10029210?hl=en>
- - [c54]
  <https://developers.facebook.com/documentation/ads-commerce/conversions-api/conversion-leads-integration>
- - [c82]
  <https://www.zoho.com/blog/index.php/general/uae-data-centres-abu-dhabi-dubai-launch.html>
- [c83] <https://www.hubspot.com/data-centers>
- [c84] <https://www.salesforce.com/eu/products/hyperforce-uae/>
