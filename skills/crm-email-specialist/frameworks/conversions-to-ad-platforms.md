# Framework: sending CRM outcomes back to ad platforms

Verified: 2026-12-06

Use when the client buys leads and the pixel only counts form fills.
Needs consent for advertising use; see
[privacy duties](privacy-duties.md).

## Why

Platforms optimise for the event they see. A form fill of any quality
looks the same; a booked consultation or a won deal teaches the
algorithm what a good lead is.

## Google

- Offline conversion import keeps the click id (GCLID) for 90 days;
  uploads must fall within that window [S35].
- Enhanced conversions for leads use hashed contact details and have a
  shorter 63-day limit [S35].
- Store gclid on the contact at form submit; upload stage events
  (booked, qualified, won) with value.

## Meta

- Conversions API: send the same event name with an `event_id` to
  deduplicate against the pixel; hash customer parameters; read Event
  Match Quality in Events Manager [S34].
- CRM lead optimisation needs Lead Ads, downstream stage events inside
  28 days, uploads at least daily, and about 200 leads a month for
  useful learning [unverified]. Below that volume, send only the final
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

## Failure modes

- Uploading without consent for advertising use.
- Duplicate events with no `event_id`: inflated numbers [S34].
- Sending won deals after the window closes [S35].
