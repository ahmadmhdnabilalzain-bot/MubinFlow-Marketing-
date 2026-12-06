# Framework: lead-source taxonomy, from UTM to CRM

Use to carry channel data from a link into the CRM so revenue maps back
to spend. Definitions of UTM and attribution live in
[measurement](../../measurement/SKILL.md); this file covers the CRM side.

## Fields

On the contact: first-touch source, medium, campaign (never
overwritten); latest-touch source, medium, campaign (overwritten); first
landing page; click ids (gclid, fbclid) where lawful and needed.
On the deal: source of the deal (the touch that created it), campaign.

## Allowed values

- Source: google, meta, tiktok, linkedin, email, whatsapp, sms,
  organic-search, direct, referral, partner, offline-event, phone.
- Medium: cpc, paid-social, email, organic, referral, qr, offline.
- Campaign: client slug plus quarter plus name, lower case, hyphens.
Picklists only; any new value needs the analyst's approval.

## Rules

1. Email and WhatsApp links always carry UTM values:
   `utm_source=email|whatsapp`, `utm_medium=flow|campaign`,
   `utm_campaign=<id>`, `utm_content=<message id>`.
2. Forms capture the UTM values in hidden fields and write to the
   first-touch fields only when empty.
3. Phone and walk-in leads: ask "how did you hear" and pick from the
   picklist; call tracking numbers map to a source.
4. Click-to-WhatsApp ad leads: store the ad id or referral from the
   first message and map it to the source value.
5. Never create "unknown" as a lasting value: report the unknown share
   monthly; above 15 per cent stop and fix. [judgment]

## Worked mini-example

Daleel: a villa owner clicks a Google ad, books by WhatsApp. First-touch
google/cpc/daleel-2027q1-ac-service is captured on the form; the
dispatcher records the job; the deal inherits the source, so cost per
booked job by campaign can be computed.

## Failure modes

- Internal links tagged with UTM, overwriting the true source.
- Email platform auto-tags clash with manual tags.
