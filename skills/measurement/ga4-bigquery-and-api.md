# GA4 BigQuery link and Measurement Protocol

Verified: 2026-12-13. Export limits and schema are from Google's help
pages; the SQL patterns are the agency's method [judgment].

Use when a client needs raw events, a report that must not be
thresholded or sampled, a CRM join, or server events sent to GA4.
Offline sales into GA4 are in [offline events](
offline-events-to-ga4.md).

## Map

Sections in order: why link; the link steps; export types and limits;
what the export lacks; schema habits; query patterns; Measurement
Protocol; failure modes.

## Export types at a glance, read 2026-12-14 [S37005][S37006]

| Type | Property | Daily event limit | Arrives |
|---|---|---|---|
| Daily | standard | 1 million | mid-afternoon, may slip |
| Daily | 360 | 20 billion | mid-afternoon, may slip |
| Fresh daily | 360 Normal, Large | none stated | by 5 am, hourly |
| Streaming | standard, 360 | none | minutes, best effort |

- Streaming: USD 0.05 per GB, about 600,000 events per GB (event
  size varies). It omits `traffic_source.name`, `.source` and
  `.medium` for new users; existing users' values need about 24
  hours, so take attribution from the daily table [S37005].
- Fresh daily is a 360 option only; a standard property cannot select
  it [S37006][S37008]. It needs billing on in Cloud.
- Late events: the daily table is updated up to 2 calendar days plus
  today after its date (table 20220101 changes through 20220104);
  later arrivals are not recorded, except a reprocessing fix.
  `event_original_occurrence_timestamp` marks events ingested after
  72 hours [S37005][S37007].
- Over 1 million a day, repeatedly: the daily export pauses and the
  missed days are not reprocessed; an invalid payment method also
  stops it, with no re-export [S37006].
- Event size: no per-event size limit appears on the export pages.
  Collection limits apply before export: 25 parameters, 100
  characters a value, 100,000 events per user per day [S37012].
- Interface against export: no modelling, thresholding or Google
  signals in the export; last click observed [S37005].

## Why link

- The export holds raw, unsampled events that you own; BigQuery access
  control governs who sees them [S4107]. Reports and explorations may
  be sampled above 10 million events a query and thresholded on
  demographics [S4111][S4106].
- Decision rule: link on day one for every property, even if nobody
  queries yet. Data before the link is not back-filled and cannot be
  re-exported [S4107]. Cost of waiting is lost history.
- The client owns the Cloud project and billing, and their own engineer
  links it; we ask for no role on it [judgment]. Hosting and queries are the
  client's own spend.

## The link

1. Create or choose a Google Cloud project and enable BigQuery; the
   client's engineer needs Editor on the property and an OWNER email on the
   project [S4153].
2. Admin, Product Links, BigQuery Links, Link; pick the project, the
   data location, the streams, and the export types [S4153].
3. Verify permissions and remove the link only on instruction
   [S4153]. A link can be deleted; deletion stops the export
   [S4153][judgment on the effect].
- Decision rule on data location: the Cloud region is set once and is
  hard to change; choose with the client and record it in the tracking
  plan. The legal view of location is the compliance pack's.
- Exclusions: choose which events to leave out, to stay under the daily
  limit [S4107]. Exclude `scroll` or `user_engagement` only if the
  client never reports on them.

## Export types and limits

- Daily: all raw events of the previous day, typically mid-afternoon in
  the property's time zone, later at times; standard properties up to
  1 million events a day [S4107].
- Fresh daily: same schema, faster, 360 only [S37006].
- Streaming: current-day data with no volume limit but billed at USD
  0.05 per GB; about 600,000 events to the GB; it leaves out new-user
  and new-session traffic source data [S4107].
- Tables: `events_YYYYMMDD` and, with streaming,
  `events_intraday_YYYYMMDD`, deleted when the daily table completes
  [S4152]. Late events update the daily table for up to three days
  [S4152].
- Decision rule: daily only for a UAE small business. Streaming only
  when a same-day dashboard is an agreed deliverable and the cost is
  approved [judgment]. Above 1 million events a day on standard, the
  export is paused or limited; filter events or move to 360 [S4107]
  (consequence read 2026-12-14, below).

## What the export lacks

- Data from Google signals is not exported, so users and event counts
  per user differ from the interface [S4115][S4107].
- Not a copy of the interface: no value added by the interface such as
  thresholding, modelled data and attribution credit [S4107].
- Requests to add product data linked to Analytics are not exported
  [S4107].
- Consent: events from denied users carry no client id; they are
  cookieless pings, and behavioural modelling is not in the export
  [S4120][S4117][judgment].

## Schema habits

- `event_params` and `items` repeat; read one parameter with an
  unnest of the key, or a scalar subquery, never a join on every key
  [S4152].
- Timestamps are microseconds in UTC [S4152]. Convert to Asia/Dubai
  before any daily total: `DATE(TIMESTAMP_MICROS(event_timestamp),
  'Asia/Dubai')`. Trap: summing by UTC date shifts four hours of each
  evening to the next day and will not match the interface.
- A session is `user_pseudo_id` plus the `ga_session_id` parameter
  [S4114][S4152]. `ga_session_id` alone is not unique.
- `user_pseudo_id` is a pseudonymous id; do not join it to a CRM
  email in the export without the client's lawful basis; use a
  `user_id` the client sets ([ga4-data-settings](ga4-data-settings.md)).
- Query the date-sharded tables with a table suffix filter, and select
  only needed columns; BigQuery bills by bytes scanned [judgment].

## Query patterns

1. Event count check: events per day per event name, last 14 days;
   compare with the interface within the tolerance in the
   [data-quality checklist](data-quality-checklist.md).
2. Purchase integrity: count of distinct `transaction_id` against rows;
   duplicates mean a reload or a second tag.
3. Landing-page conversion: first `page_view` of each session joined to
   whether a key event occurred in that session.
4. Consent share: events per day with `analytics_storage` granted vs
   denied, from the consent parameter if the tag sends it
   [unverified: field name not captured].
5. Late events: rerun yesterday's count after 3 days [S4152].

## Measurement Protocol

- It augments gtag, GTM or Firebase collection with server events; used
  alone it gives partial reporting [S4136].
- URL carries `measurement_id` and `api_secret`; the body carries
  `client_id` for web (or `app_instance_id`), the events, optional
  `timestamp_micros` [S4137].
- Include `session_id` and `engagement_time_msec` or the event is not
  tied to the session; send within 24 hours of the session start for
  the session's geography and device to apply [S4136][S4137][S4114].
- Without a tagged visit it defaults device to desktop for web
  [S4136]. Advertising ids from the online visit join by `client_id`
  [S4136].
- Reserved event names exist; read the reference page before naming
  [S4136].
- Decision rule: send a server event only when the browser event
  cannot exist (payment confirmed by webhook, CRM stage). Never send
  the same event from both without a shared id; GA4 has no
  de-duplication on `event_id` [unverified]; send one source of truth.
- The `api_secret` is a credential; keep it out of the container text
  and the repository; the client holds it.

## Failure modes

1. Linked late; history lost.
2. UTC dates used for Dubai daily totals.
3. Streaming switched on without approval; bills climb.
4. Export over the daily limit; events missing.
5. Measurement Protocol without `client_id` match; events orphaned.
6. `api_secret` pasted into a shared document.

## Read again on 2026-12-14

Google's export pages [S14319][S14320] settle the point left open
above: a standard property that keeps exceeding 1 million events a day
has its daily export paused, and the days missed are not reprocessed;
if it far exceeds the limit Google may pause at once. Editors and
administrators get an email each time, naming the pause date.
Streaming has no volume limit. The sandbox is free but its limits
apply; a Cloud project over its storage quota, or one moved from free
to paid while above the sandbox size, stops writing tables silently
[S14320]. Streaming is best effort, may miss late or failed events,
and its `events_intraday_` table is not the table to report from;
query `events_YYYYMMDD` [S14319]. User attribution for existing users
needs about 24 hours, so take it from the daily export [S14319].

## Choosing

- Month-end numbers for a board: daily export, query dated tables,
  never intraday.
- Same-day pacing dashboard for a launch: streaming for the launch
  weeks only, with the cost approved (USD 0.05 per GB).
- 800,000 events a day and growing: exclude `scroll` and
  `user_engagement` now, before the pause, and set an alert on the
  count.
- A page of figures under 100,000 rows with no need for raw events:
  the Data API, not the export.
- Property already past 1 million: filter by stream or event first;
  move to 360 only if the client needs every event.

## Traps

- Not watching the notification inbox: the pause date arrives by
  email, and missed days are gone for good [S14320].
- Joining intraday and daily tables for the same date: double rows.
- Starting the link on the day a report is due: history begins at the
  link, not before.

## Data API quotas, read 2026-12-14

Google Analytics Data API v1 quotas per property [S31416]; the first
figure is a standard property, the second a 360 property:
- Core tokens per property a day 200,000 and 2,000,000; an hour
  40,000 and 400,000; per project per property an hour 14,000 and
  140,000.
- Concurrent requests per property 10 and 50.
- Server errors per project per property an hour 10 and 50: 500, 503
  and 504 responses are charged, and past the cap the API blocks that
  project for that property.
- Realtime and Funnel methods each have their own set of the same
  numbers; one request charges only one category.
- Daily quotas refresh at midnight Pacific time; hourly quotas within
  the hour. A request charges both the per-property and the
  per-project hourly quota. Most requests cost 10 tokens or fewer;
  more rows, more columns, complex filters, long date ranges and high
  cardinality dimensions such as `pagePath` cost more.
- Potentially thresholded dimensions (`userAgeBracket`, `userGender`,
  `brandingInterest`, `audienceId`, `audienceName`) allow 120
  requests an hour per property.
- Ask for `returnPropertyQuota: true` to see the tokens left. Retry
  a 429 with backoff; do not retry a 504 in a loop.
