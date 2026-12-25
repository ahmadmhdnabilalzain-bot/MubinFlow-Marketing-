# Tracking stack

Verified: 2026-12-06. Limits and windows change; re-check the cited
page before promising a setting to a client.

Use when setting up or auditing the tag manager, analytics, ad pixels,
enhanced conversions, consent mode, offline conversion import, and call
or chat tracking. Event names are in [event taxonomy](event-taxonomy.md).
Server events and de-duplication are in
[server-side events](server-side-and-dedup.md). Consent limits are in
[consent and privacy](consent-and-privacy.md).

## Map

- Lines 27-48: the stack in one view.
- Lines 49-64: tag manager rules.
- Lines 65-84: GA4 set-up.
- Lines 85-101: pixels and server counterparts.
- Lines 102-119: enhanced conversions.
- Lines 120-141: consent mode.
- Lines 142-160: server-side tagging.
- Lines 161-196: offline conversion import.
- Lines 197-217: call and chat tracking.
- Lines 218-229: build order for a new client.
- Lines 230-265: what usually goes wrong.

## The stack in one view

1. **Data layer** on the site: the page pushes events and values in a
   fixed shape (see the example in the event taxonomy). The web
   developer owns it; the analyst owns the specification.
2. **Tag manager** (container): reads the data layer and fires tags.
   One container per site; a named owner; publish with notes.
3. **Analytics** (GA4): the neutral record of sessions, events and key
   events. Linked to the ad accounts and to BigQuery export where
   needed.
4. **Ad-platform tags**: Google tag with Ads conversion actions, Meta
   Pixel, TikTok Pixel, LinkedIn Insight Tag, Snap Pixel, as the media
   plan needs. Each gets only the events it will optimise on.
5. **Server-side layer** (optional, recommended for paid-heavy
   clients): a tagging server and the platforms' conversion APIs.
6. **First-party data return**: hashed customer data (enhanced
   conversions) and offline conversion import from the CRM.
7. **Consent layer**: the banner, its signals, and the rule that tags
   obey them.
8. **Warehouse and dashboard**: exports into a sheet or warehouse and
   a dashboard (see [reporting cadence](reporting-cadence.md)).

## Tag manager rules

- Fire tags on named triggers from data layer events, not on CSS
  selectors or button text; designers change those.
- Set up two environments (staging and live) and test in preview mode
  before publishing.
- Name tags `<platform> - <event> - <trigger>`; keep a change log with
  date, author and reason. Most "sudden changes" in a report are an
  unlogged container change.
- Restrict publish rights to the client's own named owner and the
  agency's connected account.
- The Google tag and analytics configuration must fire early (on
  initialisation, before page view) or sessions lose their start event
  and `(not set)` values appear [S88].
- Tag firing must obey consent state: marketing tags wait for the
  relevant consent signal.

## Analytics (GA4)

- One property per brand and site group; one web data stream per
  domain; cross-domain measurement configured for checkout, booking and
  payment domains.
- Mark key events per the plan; set the counting method: once per event
  for sales, and a deliberate choice for leads [S59].
- Linking: link the property to Google Ads (and Search Console) so
  auto-tagging data and audiences flow [S65].
- Attribution settings: the reporting model and lookback windows are in
  [attribution](attribution.md).
- Retention: event data in explorations and funnels is kept 2 months by
  default and can be set to 14 months on standard properties; standard
  reports are not affected [S85]. Set 14 months at setup; it is not
  retroactive [judgment]. Export to BigQuery for history; the standard
  daily export is capped at 1 million events per day [S86].
- Exclude internal traffic and test purchases; filter or label them.
- Data thresholds hide small segments and cannot be turned off [S83];
  when a slice is small, use a larger date range or fewer dimensions.

## Ad-platform pixels and their server counterparts

Browser pixel and server API pairs, with the de-duplication rule
(details in [server-side events](server-side-and-dedup.md)):
- Meta: Pixel and Conversions API; same event name and event id [S1].
- TikTok: Pixel and Events API; same event name and event id [S11].
- LinkedIn: Insight Tag and Conversions API; same event id; when both
  arrive the Insight Tag event is counted [S21].
- Snapchat: Pixel and Conversions API; `client_dedup_id` equals the
  server `event_id` [S25].
- Google: the Google tag plus enhanced conversions and offline import;
  analytics uses `transaction_id` [S61].

Install only the events needed for the campaign objectives. A pixel
that fires everything everywhere slows pages and sends more personal
data than the plan needs [judgment].

## Enhanced conversions (Google)

- What: the tag sends hashed first-party data (email, phone, name,
  address) with a conversion so Google can match it to signed-in
  accounts. Data is hashed with SHA-256 before use [S71].
- For web sales: enhanced conversions for web. For lead forms:
  enhanced conversions for leads, which join hashed lead-form data to
  offline conversions imported later [S71].
- Leads setup needs: at least one of email, phone or address, auto-
  tagging on, the customer data terms accepted, and normalised values
  (trim, lowercase, phone in international format with 11 to 15 digits)
  before hashing [S72].
- Only send data the person has agreed to share for advertising; the
  `ad_user_data` consent signal governs it [S76].
- Check: in Google Ads diagnostics the status shows as recording
  enhanced conversions; if match rates are low, the field mapping or
  normalisation is wrong [judgment].

## Consent mode (Google)

- Four signals: `ad_storage`, `analytics_storage`, `ad_user_data`
  and `ad_personalization` [S76].
- **Basic mode**: tags are blocked until the visitor uses the banner;
  nothing reaches Google if declined. **Advanced mode**: tags load with
  consent denied by default and send cookieless pings, which allows
  modelling [S77].
- Modelling needs volume. GA4 behavioural modelling: at least 1,000
  events a day with analytics storage denied for 7 or more days, and at
  least 1,000 daily users with it granted on 7 of the previous 28
  days; meeting this does not guarantee eligibility [S78]. Google Ads
  conversion modelling needs consent mode implemented correctly and 700
  ad clicks over 7 days per country and domain grouping [S79].
- Small UAE advertisers will often not reach those volumes: report
  observed conversions as a floor, not the total.
- The default state and the update call must fire before other tags;
  late updates are a known cause of `(not set)` [S88].
- For UAE-only audiences: basic consent mode until the client's lawyer
  accepts cookieless pings in writing, then advanced is allowed
  [judgment] (see [consent and privacy](consent-and-privacy.md)).

## Server-side tagging

- A tagging server runs tags in a server container as a layer between
  the browser and the vendors; it can improve page speed and reduce the
  data sent to vendors [S80].
- Put it on your own domain (same origin or a subdomain) so cookies are
  set by the server and last longer; the default cloud domain gives only
  script-set cookies [S81].
- Costs: hosting is paid by the client; a low-traffic site pays little
  but needs monitoring. Use it when paid media is a large part of
  revenue, when browser protections cut attribution (see
  [consent and privacy](consent-and-privacy.md)), or when the client
  needs control over what is sent to vendors. It is not a way to
  collect data a visitor declined.
- GA4 Measurement Protocol sends events from servers: at most 25
  events per request, 25 parameters per event, a body under 130 kB, events
  backdated up to 72 hours [S82]. It needs the browser's client id to
  join sessions. It does not de-duplicate beyond `transaction_id` [S82].

## Offline conversion import

For businesses where the sale happens off the site (clinic, advisory,
home services).
1. Capture the click id (`gclid` for Google, `fbclid` mapped to `fbc`
   for Meta, `li_fat_id` for LinkedIn [S16505], `ttclid` for TikTok
   [S16506]) in hidden form fields and store it with the lead in the
   CRM or spreadsheet. Case matters for `gclid` [S73].
2. Keep auto-tagging on in Google Ads [S73].
3. Create the conversion action for the import first, then upload; wait
   4 to 6 hours after creating it before the first upload [S73].
4. Upload within 90 days of the click (63 days when enhanced-conversion
   personal data is used) [S73][S74]; the Google pages
   re-read 2026-12-13 state neither age, so re-check. A conversion
   time earlier than the click is rejected [S74]. Upload on a
   schedule; daily is typical.
5. Import the stage, not just the lead: qualified, attended, won, with a
   value where there is one. LinkedIn's API accepts events within the
   past 90 days with a matched user identifier [S20].
   Click-id details read 2026-12-14: LinkedIn's `li_fat_id` is added to
   landing URLs when enhanced conversion tracking is on; with the
   Insight Tag the first-party cookie lasts 30 days from the latest ad
   click, and the id stored against a member profile lasts 365 days
   for Conversions API matching [S16505]. TikTok's `ttclid` is appended
   to the landing URL, can reach 1,000 characters (never truncate),
   is stored by the pixel as a first-party cookie of the same name,
   and TikTok advises a storage time of 28 days or more; a new
   `ttclid` replaces the stored one [S16506].
6. If no CRM exists (Sahaab, Daleel), start with a shared sheet that the
   reception fills: date, source, click id, outcome. A manual daily
   upload beats no signal.

Where the click id cannot be stored (phone and WhatsApp leads without a
form), use call-tracking numbers or a WhatsApp message prefilled with a
code, and upload with matched customer data instead.

## Call and chat tracking

- **Calls**: dynamic number insertion shows a different tracking number
  per source and records source, duration and outcome. Use a UAE number
  from a provider the client controls; port-out rights in the contract.
  Google Ads call assets and website call conversions have their own
  counting [S67]. Judge a call by duration over a threshold and by
  whether it was answered; unanswered calls are a staffing problem,
  not a media result.
- **Click-to-chat**: a tap on a WhatsApp link is a secondary
  conversion. For a real conversation start, use the WhatsApp Business
  API or app webhooks to record that a message was received after the
  tap [unverified: setup varies by provider]. Messages that start from
  a click-to-WhatsApp ad open a free service window of 7 days [S37].
- **Website chat**: fire `chat_started` and `chat_lead` events; pass
  the source into the chat transcript.
- **Google Business Profile**: calls, directions, website clicks,
  messages and bookings are reported in the profile; they are not tied
  to ad campaigns, so tag the profile website link with a medium for
  profile traffic (see [UTM convention](utm-convention.md)) [S31].

## Build order for a new client (days)

1. Day 1 to 2: access, container, analytics property, data layer spec.
2. Day 3 to 5: key events, enhanced conversions, consent banner and
   signals; test with real submissions.
3. Day 6 to 8: ad pixels, server-side where justified, offline
   capture fields in forms and CRM.
4. Day 9 to 10: audit with the
   [data-quality checklist](data-quality-checklist.md) before any budget
   is spent at scale. Spend only a test budget until the primary
   conversion is verified [judgment].

## Failure modes

- Double tag: two containers or a hard-coded tag plus the container;
  conversions counted twice. Detect with a test order and the debug
  view.
- Pixel on a consent-blocked page: events missing for a whole segment.
- Thank-you page indexed or reloadable: fires on revisit; use a one-time
  event with an id.
- Cross-domain break: checkout traffic shows as referral from the shop;
  fix the linker settings.
- Platform shows conversions the analytics lacks: usually a longer
  window or view-through credit, not a fault (see
  [attribution](attribution.md)).

## Choosing

- Leads decided off the site (clinic, advisory, home services): store
  the click id with the lead and import the stage; pick the id by
  platform: `gclid`, `fbc` from `fbclid`, `li_fat_id` [S16505],
  `ttclid` [S16506].
- Shop on one platform with a pixel: add the server route only when
  match quality or blocked browsers cost real orders; share one id
  ([server-side and dedup](server-side-and-dedup.md)).
- TikTok storage: keep the pixel's cookie, or store 28 days or more
  yourself; a new `ttclid` replaces the old one [S16506].
- Phone and WhatsApp leads with no click id: a call-tracking number or
  a required source field, never a guess.

## Traps

- Truncating `ttclid` in a database column under 1,000 characters
  [S16506].
- Dropping `li_fat_id` at a form that rewrites the URL: capture on the
  landing page, not the thank-you page [S16505].
- Assuming a LinkedIn cookie outlives 30 days; the member-profile
  copy lasts 365 days but is used only for API matching [S16505].
