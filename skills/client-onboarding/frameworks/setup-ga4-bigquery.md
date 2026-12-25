# Set-up: GA4 to BigQuery at onboarding (daily or streaming, cost, gaps)

Verified: 2026-12-14 on the Analytics Help export and link pages and
the Cloud sandbox page [S37805][S37806][S37807]. Read when a client
asks for raw data, a CRM join or a dashboard fed from BigQuery, and
before any link is made. Schema, queries and the Measurement Protocol
are the measurement pack's
[GA4 BigQuery file](../../measurement/ga4-bigquery-and-api.md); this
file is the onboarding decision and the values to write in the record.

## 1. Export types: exact values [S37805]

- Daily: all raw events of the previous day, once a day, typically
  mid-afternoon in the property's time zone, at times later or the
  next day. Standard property: up to 1,000,000 events a day (360:
  20 billion). No modelling; last click observed.
- Fresh daily: Analytics 360 only ("Normal" and "Large" properties);
  not offered on a standard property. Needs an upgraded link
  [S37806].
- Streaming: current-day data within minutes, in the table
  `events_intraday_YYYYMMDD`, deleted when `events_YYYYMMDD` is
  complete. No volume limit. USD 0.05 per GB, about 600,000 events to
  the GB (event size varies). Best effort with no completeness
  target: it can have gaps from late events or failed uploads.
- Streaming leaves out new-user and new-session traffic source data
  (`traffic_source.name`, `.source`, `.medium` for new users);
  user attribution for existing users needs about 24 hours, so take
  attribution from the daily export [S37805].
- Both Daily and Streaming can be on at once. Storage and query cost
  in BigQuery is charged to the project on top, for every export type
  [S37805].

## 2. What the link needs [S37806]

- On the property: Editor or above. On the Cloud project: an email
  with OWNER access. A valid payment method on file; if payment
  fails the export stops and that time cannot be re-exported.
- Region: chosen at link time and fixed once the dataset exists.
  Changing it means deleting the link, copying the data, recreating
  the dataset and the link; exports pause in between and leave a gap
  (cross-region dataset replication avoids the gap) [S37806].
- Data begins within 24 hours of linking [S37806]. Exported data
  cannot be re-exported [S37805]; nothing on the pages says earlier
  days are filled in, so treat history before the link as lost
  [judgment].
- A standard property that consistently exceeds 1,000,000 events a
  day has its daily export paused, and earlier days are not
  reprocessed; Google may pause at once if it is far over. Editors
  and administrators get an email each time. Exclude events or
  streams to stay under [S37806].
- Changing the property time zone shortens or lengthens that day's
  export window and shows one unusual event count [S37806].

## 3. The sandbox trap [S37807]

A project with no billing is the BigQuery sandbox: 10 GiB lifetime
storage (not refunded on deletion), 1 TiB of query data a month, and
every table expires after 60 days by default. It does not support
streaming data or DML. Consequence for onboarding: link into a project
that has the client's billing account, or the history silently
disappears at 60 days and streaming cannot run. Upgrading later can
make an export fail if the project already holds over 10 GB
[S37806]. Billing is the client's: it is a spend, so the account
manager gets the client's yes first.

## 4. Numbered check: choose and link

1. Ask what the data is for. No named use: do not link yet, but say
   that history before the link is lost, and write the date. Done
   when the use or the date is in the record.
2. Pick daily unless a same-day dashboard is an agreed deliverable
   (rule: streaming only on a written yes to the cost). Done when the
   choice and its reason are written.
3. Estimate events a day from Realtime or the last 30 days of reports.
   Over about 800,000 on a standard property [judgment]: plan event
   exclusions now. Done when the number and the headroom are written.
4. Cost for streaming: events a day times 30, divided by 600,000,
   times USD 0.05. Done when the monthly figure is in the note to the client.
5. Client creates the Cloud project in their own organisation, adds
   billing, and gives the agency BigQuery roles; the link is made
   by the client's OWNER. Done when the link row shows the project.
6. Confirm region with the client and record it. Done when written.
7. After 24 hours, check the dataset for `events_YYYYMMDD`. Done when
   yesterday's table exists with a plausible event count.

Worked case. A Dubai clinic: 40,000 events a day, no live dashboard.
Step 2: daily. Streaming would be 40,000 x 30 = 1.2M events, 2 GB,
about USD 0.10 a month, trivial to the bill but with attribution
gaps (section 1), so it is not chosen. Headroom against the
1,000,000 limit is 96 per cent. A shop at 900,000 events a day sits
at 90 per cent: exclude `scroll` only if the client never reports on
it, and recheck monthly.

Trap: linking in the agency's own Cloud project "for now". The
client then pays or loses the data when the agency leaves; the link
is moved only by deleting it and starting again, with a gap.

Guidance for marketers; the data location and consent view belong to
the compliance pack.
