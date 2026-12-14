# Offline events from a CRM into GA4

Verified: 2026-12-13; Google and Meta upload rules re-read 2026-12-14
[S14323][S14324][S14325][S14326]

Read when a lead closes in a CRM, on a phone call or in a showroom
and the client wants that sale or stage visible in GA4 and in the ad
platforms. Keep the click identifiers and consent rules in
[consent and privacy](consent-and-privacy.md) and the dedup rules in
[server-side and dedup](server-side-and-dedup.md).

## Two routes

1. **Data Import (CSV)** for events: you upload a CSV that matches
   the GA4 event schema. Required: `client_id` (or
   `app_instance_id`), `measurement_id` (or `firebase_app_id`) and
   `event_name`. Optional: `timestamp_micros` (an event must fall
   within the previous two calendar days plus today; otherwise the
   upload time is used), `user_id`, consent signals, event
   parameters. Reports can take up to 24 hours to show the data
   [S155].
2. **Measurement Protocol**: an HTTP call per event from the CRM or a
   server. It supplements tagging; the page must already collect
   `client_id`, because the protocol joins to it [S156]. Include
   `session_id` and send within 24 hours of the session start to
   keep that session's geography and device; otherwise the latest
   values for that client are used [S156].
   Set `timestamp_micros` to when the event happened, not when you
   send it: up to 72 hours back is kept; older is moved to 72 hours
   ago (default) or rejected if you set `ENFORCE_RECOMMENDATIONS`
   [S4001]. Backdating does not extend the 24-hour session window or
   the 48-hour join to client-side events [S4001].

Purchases sent by import or protocol de-duplicate against the tag by
`transaction_id`: rules in [import and de-dup](ga4-import-and-dedup.md).

Choose the protocol when the CRM can call an endpoint, the CSV when a
person uploads weekly. Both only work if the identifier was stored.

Limits and validation, read 2026-12-14:
- Measurement Protocol: up to 25 events and 25 user properties a
  request; body under 130 kB; event name 40 characters, parameter
  name 40, parameter value 100 (500 on a 360 property), user
  property name 24 and value 36 [S31404]. Never invent a
  `session_id` on the server: it starts a server-only session with no
  source or landing page [S31403].
- Validate first: post to the validation server (the URL has
  `/debug`); events sent there never reach reports. Use
  `validation_behavior: ENFORCE_RECOMMENDATIONS` while building, and
  leave it unset in production. It rejects events and user
  properties older than 72 hours. The server does not check
  `api_secret` or `firebase_app_id`, and a malformed event can still
  return HTTP 200, so read `validationMessages` (codes such as
  `NAME_INVALID`) [S31405][S31404].
- Data Import (events): up to 10 data sources; custom dimensions need
  up to 4 hours before an upload can use them; reports may take up
  to 24 hours; unattributable rows show as "(unassigned imported)",
  caused by no `session_id` or `session_start`, or no matching online
  profile; reserved names are rejected [S31406].

## Method

1. At form submit, capture the GA `client_id`, `session_id`, the
   click ids (gclid, gbraid, wbraid, fbclid) and the consent state
   into hidden fields, and store them on the CRM contact. Done when
   a test lead shows all four in the CRM [judgment].
2. Define the offline events: `qualified_lead`, `appointment_held`,
   `deal_won` with `value` and `currency` (AED). Keep names to the
   [taxonomy](event-taxonomy.md).
3. Send only for contacts whose stored consent covers it. No stored
   consent: do not send [judgment].
4. Send within the window of the route: CSV, the event's own time
   within the previous two calendar days plus today, else upload time
   [S4002]; protocol, 72 hours [S4001]. Late events land on the
   wrong day.
5. Reconcile: CRM won deals for the week against GA4 imported
   events. Done when the gap is under 10 per cent or each missing
   row has a reason [judgment].

## What goes wrong

- Events without `session_id` or a matching profile appear as
  "(unassigned imported)" and carry no channel [S155]. Since 7
  December 2026 this is its own classification in Acquisition
  reports, apart from tagged channels [S39222].
- A person with no stored `client_id` (phone call, walk-in) cannot be
  matched; use `user_id` only if the site sends it too, else report
  them offline and apart.
- Double counting when the same sale is also a browser event; use one
  transaction id and keep it in both [judgment].
- Deleting a data source does not delete uploaded data; deletion
  needs a data-deletion request [S155].
- Ad-platform upload is a separate route with its own clock. Read it
  per platform (2026-12-13); Google and Meta both want the time the
  conversion happened, not the click time:
  - Google Ads: Conversion Time is when the conversion occurred, with
    a time zone; upload an extra day each run; 24 to 48 hours to
    show; duplicates are matched on action, time and identifier
    [S4004]. The action's conversion window (1 to 90 days) bounds how
    long after the click it can count [S4005]. A click older than
    the window is refused for that row with a partial failure,
    "click occurred before this conversion's click-through
    window" [S14323]. Since 15 June 2026 new
    implementations must use the Data Manager API; full rules,
    precedence and adjustments in [Google Ads conversion upload](
    google-ads-conversion-upload.md) [S31407].
  - Meta (Conversions API, offline): `event_time` up to 7 days before
    sending; one older event fails the whole request. The page also
    advises uploading store transactions within 62 days; where the
    two differ plan on 7 days [S4003]. The page does not say which governs
    for store events; the 7 day rule is the one that returns an error [S14325].
    Offline events dedupe only against other offline events, window
    7 days [S4003].
  - TikTok: not opened for this pack; read its Events API page that
    day [unverified].
  See also [server-side](server-side-and-dedup.md) and the PPC pack's
  lead-signals file.

## Choosing

- Walk-in clinic that books by phone: store `client_id` and click
  ids on the form, then Measurement Protocol events from the CRM
  within 72 hours, and a Google Ads upload for the click.
- Weekly sales review by a human: CSV Data Import; set each event's
  own time; no more than two days back [S155].
- Sale closes 30 days after the form: GA4 cannot place it on the
  original session (24 hours) and cannot join it to client-side events
  after 48 hours; send it as a CRM event and report it apart
  [S14326].
- Meta needs the sale: Conversions API offline events, send within 7
  days of the sale, or the whole batch fails [S14325].
- Google Ads needs the sale: Data Manager or enhanced conversions
  for leads, with consent fields set; unset consent may leave the
  conversion unattributable [S14323].

## Traps

- A batch of events with one stale `event_time`: Meta rejects the
  whole request and processes none [S14325].
- Synthetic `session_id` created on the server: starts a server-only
  session with no source or landing page [S14326].
- 25 events a request and 130 kB a body: a bulk backfill needs
  batching [S14326].
- Unhashed email or phone in a Google Ads upload template, except in
  a one-time manual upload [S14324].
- Using the old gclid template while enhanced conversions for leads
  is on: upload errors [S14324].

Guidance for marketers, not legal advice; confirm with counsel before
sending personal data.
