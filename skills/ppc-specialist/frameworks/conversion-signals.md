# Conversion signals: events, server-side, offline, consent

Verified: 2026-12-06

Use when setting up or debugging what the platforms learn from. For
definitions of events and tracking plans see the
[measurement pack](../../measurement/SKILL.md). This file holds what
the paid platforms need.

## Principle

The algorithm optimises to the event you give it. A page-view counted
as a conversion teaches it to find people who view pages. Give it the
deepest event that still happens often enough for the volumes in
[bidding](bidding.md).

## Meta

- Send the same event from the browser pixel and the server (Conversions
  API). Meta treats events as identical when event name and event ID
  match; the pixel `eventID` must equal the server `event_id` and the
  names must match [S8][S12].
- If both arrive, Meta keeps the first one received; later duplicates
  inside 48 hours are discarded [S12][S8]. A fallback
  exists using event name plus external ID or fbp [S12].
- Test it: in Events Manager open Test events, trigger one action on
  the site, and confirm the browser and server lines show as one event
  "deduplicated", not two received [S12]. Done when a single
  purchase or lead shows once.
- Event match quality scores 0 to 10 per server event, using the last
  48 hours; email and click ID weigh most; hash contact data
  [S11]. Aim for 6 or more on lead and purchase events [judgment].
- Levers for match quality, by Meta's priority: email and click ID high;
  phone, external ID, browser ID, country and birth date medium; names,
  city and postcode low. The score needs website events sent through the
  Conversions API with the action source set to Website [S161]. Send
  every lever you hold with consent, hashed as Meta's developer pages
  say; never send data the client's consent does not cover
  ([UAE angle](../uae.md)).
- Aggregated Event Measurement is the protocol for web and app events
  from iOS 14 and later devices, and server events can also be processed
  under its limits [S145]. For website events Meta's help page (read 11
  Dec 2026) says you no longer rank eight conversion events per domain;
  the Events Manager tab was removed, and value sets and domain
  verification are not needed for event setup. The page gives no date
  for these changes and names no limit for Conversions API events. Do
  not tell a client to rank eight events (`docs/research/local-reads.md`
  section 4a). Practice: make the deepest event that still meets the
  learning volume the top priority, and keep Lead or Purchase, not
  page views, at the top.
- Redundancy: run pixel and server together so one covers the other, with
  a shared event ID so the pair counts once (above).
- Monitor Event coverage (aim for 75% of events also covered by the
  server), Event deduplication and Data freshness [S13].

## Google

- Enhanced conversions send hashed (SHA-256) first-party data with the
  conversion; for leads they also need an upload of the same hashed
  data matched by click ID [S33][S34]. Customer Match eligibility,
  formatting and the Data Manager API are in measurement
  first-party-data-stack.md.
- Offline import needs auto-tagging; the click ID is kept 90 days;
  conversions with personal data must be under 63 days old
  [S4106]; upload at least daily; wait 4 to 6 hours after creating
  the action [S37]. Upload steadily for one to two conversion cycles
  before relying on the data for bidding [S21].
- From 15 June 2026 new uploads of offline and enhanced-lead data go
  through the Data Manager API, not the Google Ads API
  [S34]. Check this before promising an automation
  ([API and automation](api-automation.md)).
- Primary actions feed the Conversions column and bidding; secondary
  actions are for observation only. Mark exactly the outcomes you want
  optimised as primary [S38].
- Consent mode passes four parameters (ad_storage, ad_user_data,
  ad_personalization, analytics_storage); Google's pages are
  written around another region's rules, and modelling begins
  after about 7 days of data [S35][S36]. For a UAE
  client use basic consent mode (no tag loads before a yes) until the
  client's lawyer accepts the cookieless pings in writing; visitors opt
  in before analytics, ads and recording tags [judgment].

## Other platforms

- TikTok: send the same `event_id` from pixel and Events API; matching
  events merge when the second arrives more than 5 minutes after the
  first and within 48 hours [S80].
- Snapchat: pixel `client_dedup_id` must equal the CAPI `event_id`,
  with the same event name, inside 48 hours [S85]; CAPI events
  must be under 37 days old [S84].
- LinkedIn: Insight Tag plus Conversions API; CAPI limits are 600
  requests a minute and 5,000 events per batch; attribution runs up to
  180 days for most events [S70].

## Calls and chats (the UAE normal)

1. Count a WhatsApp click as a lead only as a proxy; real value
   needs the booking. Capture the chat start as an event, then import
   booked and attended outcomes weekly from the client's sheet.
2. For calls: use call tracking numbers with duration threshold (for
   example 60 seconds) as the conversion, and import the closed
   outcome later [judgment].
3. Done when the platform's conversion count is inside the tolerance
   in the measurement pack's data-quality checklist, over four weeks.

## Failure modes

- Double counting: pixel and server both counted, no shared ID. Detect:
  platform conversions exceed client records by a wide margin.
- Duplicate actions: a "purchase" in Google Analytics and a Google Ads
  tag both marked primary. Detect: two primary actions fire per sale.
- Reading the drop behind a consent banner as a broken tag. Tags wait for a yes
  (basic mode): report the gap, never fire them early.
