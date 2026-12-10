# Offline events from a CRM into GA4

Verified: 2026-12-10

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

Choose the protocol when the CRM can call an endpoint, the CSV when a
person uploads weekly. Both only work if the identifier was stored.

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
4. Send within the two-day window where using the CSV timestamp;
   older events upload as the time of upload and distort the day
   [S155].
5. Reconcile: CRM won deals for the week against GA4 imported
   events. Done when the gap is under 10 per cent or each missing
   row has a reason [judgment].

## What goes wrong

- Events without `session_id` or a matching profile appear as
  "(unassigned imported)" and carry no channel [S155].
- A person with no stored `client_id` (phone call, walk-in) cannot be
  matched; use `user_id` only if the site sends it too, else report
  them offline and apart.
- Double counting when the same sale is also a browser event; use one
  transaction id and keep it in both [judgment].
- Deleting a data source does not delete uploaded data; deletion
  needs a data-deletion request [S155].
- Ad-platform upload (Google offline conversions, Meta
  conversions API) is a separate route with its own limits: see the
  PPC pack and [server-side](server-side-and-dedup.md).

Guidance for marketers, not legal advice; confirm with counsel before
sending personal data.
