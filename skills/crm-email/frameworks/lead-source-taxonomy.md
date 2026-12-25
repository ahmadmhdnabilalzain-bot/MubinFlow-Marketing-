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

The values for links come from the UTM convention and the naming
conventions in the [measurement](../../measurement/SKILL.md) pack
(UTM convention file; naming conventions file). Use them unchanged:
source is the sending platform (the email platform's name, `whatsapp`
or `sms`), medium is `email`, `whatsapp` or `sms`, and the campaign
value follows the naming pattern. The CRM picklists below mirror them
and add the sources that never have a link: `phone`, `walk-in`,
`referral`, `offline-event`.
Picklists only; any new value is added in the measurement plan first.

## Rules

1. Email, WhatsApp and SMS links always carry UTM values built to the
   measurement pack's convention: source is the sending platform,
   medium is the channel, campaign follows the naming pattern, content
   is the message position (for example `e2-cta`).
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
google/cpc/`dal_auh_sal_goog_ac-service_always` is captured on the form; the
dispatcher records the job; the deal inherits the source, so cost per
booked job by campaign can be computed.

## Failure modes

- Internal links tagged with UTM, overwriting the true source.
- Email platform auto-tags clash with manual tags.

## Choosing

- Paid search and social with a form: hidden UTM fields write first
  touch once. Not the platform's auto source: it overwrites.
- Phone-heavy business (clinic, home services): call-tracking number
  per campaign plus a mandatory "how did you hear" picklist at the
  desk. Not free text.
- Click-to-WhatsApp ads: store the ad referral from the first message;
  without it the lead reads as direct.
- Referral business: a referral source with a named referrer field;
  report referrers, not just "referral".
- Offline event: one source value per event, the event name in the
  campaign field.
- Latest touch for a flow's content, first touch for budget. Choose by
  the question: "where did this customer come from" or "what moved
  them".

## Traps

- Case drift: `Google`, `google`, `GOOGLE` become three sources; lower
  case in the form and the picklist.
- UTM on internal links.
- Source overwritten on every form fill by a returning customer.
- Click ids stored without a lawful basis in the privacy notice.
- A reported "unknown" share left to grow past 15 per cent.
