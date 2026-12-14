# Framework: Klaviyo and Mailchimp set-up, as a person's spec

Verified: 2026-12-10; Klaviyo and Mailchimp pages re-read 2026-12-14
[S17908] to [S17918], which supersede the readings of 2026-12-10
([S95], [S96], [S97], [S100], [S101], [S102], [S103]). Both vendors
change screens and plans often. This file names settings and rules,
never click paths; a person finds the setting by its name. Re-read the cited page the day you write a spec.
Pick the platform with [CRM platforms](crm-platforms-uae.md) and
[tools](../tools.md); API limits are in tools.md. The agent has no
connector for either platform: the spec below reaches the client's
account through a person
([build hand-off](../playbooks/platform-build-handoff.md)).

## 1. Klaviyo

Fit: stores with events (orders, checkouts) and repeat purchase.
Rimal is the fixture case.

### Account and identity

- One account per brand. Sending domain: a branded (dedicated)
  subdomain, prefix `send` for marketing and a different prefix for
  transactional traffic: one account cannot hold the same full
  sending domain twice [S17914]. Enter the prefix only, at most 63
  characters, no spaces or accents. Pick one that no website, inbox
  or mail service already uses in DNS [S17914]. Done when headers
  show SPF, DKIM and DMARC aligned on the subdomain
  ([deliverability](../playbooks/deliverability.md)).
- Data region: not read for this pack [unverified]. Ask the client's
  account manager for the data-centre statement before telling a
  client where data sits.

### Consent and import

- Profiles carry a consent status per channel: subscribed,
  unsubscribed, never subscribed [S99]. "Never subscribed" can still
  receive event-triggered mail such as a basket reminder, so a flow's
  audience rule must say which statuses it accepts [S99][judgment].
- CSV import: file at most 50 MB; first column email or phone; one
  consent column per channel (email marketing, SMS marketing, SMS
  transactional) with a timestamp column. A blank cell leaves consent
  unchanged; a timestamp with no status subscribes the person; the
  oldest accepted consent date is 1 January 1990 [S17912][S17913].
  Uploads do not send a double opt-in email, and a flow triggered by
  the list fires on the import, so pause it first [S17912]. A
  subscription event with a past timestamp triggers no flow unless
  `historical_import` is false [S17913].
- The bulk-consent screen asks whether to apply consent to everyone
  without a value. Choose "only import the consent in my file" unless
  every row has consented [S98]. For Rimal: import the 6,100 with
  consent and their source and date; do not import the 3,300 marketplace
  contacts as subscribed. Load them as never subscribed or keep them out
  until the re-permission series
  ([consent](../playbooks/consent-and-preferences.md)).
- Do not put backdated consent timestamps in a file used to resubscribe
  people [S98].

### Flows

- Trigger types: list, segment, metric (event), date property. Choose
  by the data that exists on day one; a metric that is not yet
  flowing cannot trigger [S17908].
- Re-entry (set on every flow): three choices, no re-entry, whenever
  the person re-qualifies, or after a minimum period [S17909]. No
  re-entry for a welcome series and legal notices; re-qualifies for
  lifecycle and behaviour flows; a period for winback and retention.
  It is the single control now: older "has not been in flow" filters
  were translated into it, so do not add them back [S17909]. A
  manual segment edit, a merge or repeat activity while still in
  the segment does not cause re-entry [S17909].
- Messages: draft messages are skipped, not waited on; a manual
  message sends nothing, puts the person in Needs Review, and they
  still move on after the delay [S17908]. A flow with every message
  in draft admits no one. A live edit applies to everyone still
  waiting, so change copy only after a seed test, not in the middle
  of a send window [S17908].
- Delays go between messages; consecutive messages with no delay fire
  together [S94].
- An integration that syncs late: a flow still catches an event synced
  within four hours of when it happened, or within the first delay if
  that is longer; later than both, the person is skipped [S17908].
  Check each integration's sync time before relying
  on a 1-hour basket flow.
- Back-fill ("add past profiles"): looks back at most two years, uses
  a copy of data that refreshes periodically so the last 30 minutes
  may be missed, and needs dynamic coupons made static and MMS
  converted to SMS first [S17910]. Use it once, on a new flow, with the first-10
  check; never to restart a stopped flow for old events.
- Sunset: Klaviyo's own Sunset (Email) segment is: can receive email,
  created at least 180 days ago, received at least 5 emails in the
  last 72 weeks, and zero opens, clicks, site activity, product
  views, checkouts and orders over all time [S17911]. Run it through
  a final flow, then suppress. Its suppression screen is stricter:
  created 365 days ago, no suppression in the last 90 days; a
  profile unsuppressed cannot be suppressed again for 90 days
  [S17911]. A 180-day no-open rule is a tighter house rule, not
  the vendor's. After Apple Mail privacy changes, count clicks and purchases,
  not opens ([metrics](metrics-after-mpp.md)).
- Reading revenue: new-account defaults are 5 days for email opens
  and clicks, 5 days for SMS clicks, 12 hours for SMS delivery and
  24 hours for push opens, under last touch [S17915]. Touchpoints
  and days are set per channel in Settings, Attribution, so opens
  can be left out [S17915]. Opens are a touchpoint, so a client with
  62 per cent Apple Mail is over-credited: keep clicks only, and
  report with a holdout. A non-opener segment needs both open and
  click conditions, since a click can land before the open records.

### Pitfalls

- Importing with no consent timestamps; flows firing on an import.
- A flow trigger copied without re-entry set, so a person gets the
  welcome series twice.
- Test or example addresses are dropped from events, so a test with
  `@example.com` shows nothing [S72].

## 2. Mailchimp

Fit: under about 5,000 contacts, newsletters, simple automations,
no store events. Daleel is the fixture case.

### Account and identity

- Authenticate the sending domain: two CNAME records for DKIM and one
  TXT record for DMARC, then verify; Gmail and Yahoo require it for
  senders over 5,000 a day [S17918]. Changing the CNAME records later
  can break the stored authentication [S104]. Domain verification is
  a different step from authentication and does not improve delivery
  [S17918].
- Free mailbox domains (Gmail, Yahoo) cannot be authenticated [S17918]:
  a client sending from a gmail address cannot meet the rules; move it
  to the client's own domain first.

### Audience and consent

- One audience per brand where possible; audience-based pricing makes
  duplicate contacts and a second audience cost money
  ([tools](../tools.md)).
- Double opt-in works only on Mailchimp signup forms; for a form built
  elsewhere or the API, add the contact as `pending` [S17916][S73]. A
  reCAPTCHA step is part of the double opt-in and cannot be turned off
  [S17916].
- Tags, groups and segments are not the same thing: tags are labels
  you apply, groups are choices a person makes, segments are saved
  searches. Put consent source and date in contact fields, not in a
  tag [judgment].

### Automations

- Plan limits govern the design: up to three triggers on a Standard
  plan or higher, up to five filters per trigger, four steps on
  Essentials and up to 200 on Standard or higher, up to ten wait rules
  in one flow [S17917]. Read the client's plan before drawing a nurture
  with eight emails.
- A live flow is paused to edit, and pausing stops people moving on
  [S17917]. Edit at a quiet hour and say so on the change log.
- SMS is an add-on needing an approved programme; abandoned-cart SMS
  forces double opt-in [S17916][S17917].

### Pitfalls

- Treating a tag as consent.
- Two audiences holding the same person: counted twice, emailed twice.
- A flow with a "wait for trigger" step that never fires, holding
  people for ever; add an exit.

## Choosing

- Store with orders, checkouts and repeat purchase, events flowing:
  Klaviyo. Not Mailchimp where the flow needs more than the plan's
  triggers and steps (3 triggers, 4 or 200 steps) [S17917].
- A newsletter and a welcome email for under about 5,000 contacts,
  no store: Mailchimp, on a plan that matches the steps you drew
  (4 steps on Essentials). Not Klaviyo: its event model adds set-up
  this client will not use [judgment].
- A client that must prove consent per channel: either, with the
  import rules above; the consent column and timestamp matter more
  than the platform.
- A client above 100,000 profiles with an app: leave both for
  [Braze or MoEngage](platform-braze-moengage.md) only after the
  residency question; otherwise stay.

## Moving off a free mailbox, step by step

For a small client sending from a Gmail or Yahoo address; free
mailbox domains cannot be authenticated [S104].
1. Own a domain; keep registrar login with the owner.
2. Create a business mailbox on it and a `news.` subdomain for
   newsletters, so mail from the people stays apart from bulk.
3. Publish SPF for the mailbox and the platform, add the platform's
   DKIM records (Mailchimp: two CNAME, one DMARC TXT), then DMARC
   with `p=none` and an address for reports [S104].
4. Verify with the connect-email checks; send to Gmail, Outlook and
   Apple Mail seeds and read the headers for pass and alignment.
5. Tell the list once, from the old address, in one short message
   to consented subscribers: the new sender name and address; reply-to
   on the new one; forward the old address for 90 days.
6. Send one clean batch (a list under 5,000 needs no ramp); read
   complaints and bounces; move DMARC to `quarantine` after clean
   reports for a few weeks [judgment].
7. Stop sending from the free address and note the date.

## 3. How this agent gets the same result

The agent does not log into either platform. It produces a spec: each
setting named with its value, why, the evidence to send back and the
done-when. The client's operator builds it. The agent then reads the screenshots
and exports against the spec. A tool the app gives it for sending is
`message_send` (signed campaign, named customers, consent read per
customer); it is not a platform builder.

## Worked example: Rimal's first Klaviyo import

Spec lines (abridged): CSV of 6,100 rows with `Email Marketing Consent`
= SUBSCRIBED, timestamp from the consent export, source column; bulk
consent: "only import the consent in my file"; the 3,300 marketplace
rows are not in the file. Welcome flow: list trigger, no re-entry,
1-hour delay, then email 1. Basket flow: metric trigger, allow
re-entry after 30 days, delays 1 hour, 24 hours, 72 hours; the
discount only in the last. Add past profiles: not used on the welcome
flow. Return evidence: the import summary page and one profile with a
timestamp.

## Failure modes

- Quoting a plan limit from memory; read the client's plan page.
- A spec that gives screen paths that moved last month.
- A back-fill or import that fires a flow on people never meant to
  receive it: pause the flow or check re-entry first.
- No evidence step, so the agent signs off what it never saw.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
