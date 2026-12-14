# GA4 data import and purchase de-duplication

Verified: 2026-12-14 on Google Analytics Help [S37000][S37001]
[S37002][S37003][S37004][S39214][S39215][S39221]. Method rules are the
agency's [judgment].

Read when a client uploads data into GA4 (a CRM file, a transaction
log, ad cost) or sends the same purchase from the browser and a
server. Offline routes and click ids are in [offline events](
offline-events-to-ga4.md); other platforms' dedup is in [server-side
and dedup](server-side-and-dedup.md).

## Kinds of import and their limits [S37000]

| Kind | Joined | Sources per property | Storage |
|---|---|---|---|
| Campaign data | query time | not stated | 1 GB, all sources |
| Item data | query time | up to 5 | 1 GB, all sources |
| User data (User ID or Client ID) | processing | up to 10 | none stated |
| Events | processing | up to 10 [S37001] | none stated |
| Custom event data | query time | up to 5 | 1 GB, all sources |

- One import source: at most 1 GB. Uploads: 120 a property a day.
  Current quota use shows under "Quota information" in Data import.
- Processing-time imports join as data is collected and are never
  joined to history already processed, and they reach BigQuery.
  Query-time imports join when a report opens, are not available in
  audiences or exploration segments, and vanish from reports if the
  file is deleted [S37000].
- Same keys uploaded again overwrite; new keys append [S37000].
- Uploads: manual CSV, or SFTP on Daily, Weekly or Monthly with a
  start hour [S37000]. Reports show imported events after up to 24
  hours; a new custom dimension needs up to 4 hours before a file
  can use it [S37001].
- Event rows: `client_id` (or `app_instance_id`), `measurement_id`
  (or `firebase_app_id`), `event_name`; `timestamp_micros` must be
  within the previous 2 calendar days plus today, else the upload
  time is used [S37001]. No personal data in the file.
- Labels: events with no `session_id` or `session_start`, or no
  matching online profile, report as "(unassigned imported)". Since
  7 December 2026 it is a traffic channel of its own in Acquisition
  reports, so tagged channels stay clean [S37001][S37004].
- Deleting a data source does not delete data; a data-deletion
  request does [S37001].

## After an upload: the numbers GA4 shows [S39214]

Open Admin, Data collection and modification, Data import, then the
row of the import source; it lists the history of each upload.

- **% imported**: rows imported divided by rows in the file. Shown
  for cost, item and custom event data import.
- **Match rate**: for item and custom event data, the share of keys
  in the file found in the property in the last 90 days; for cost
  data, the share of rows joined to Analytics data, over the most
  recent 2 years of the file.

- Quote the labels as the interface spells them: "% imported" and
  "Match rate" [S40701]. Which import shows what: cost, item and
  custom event data show both; user data and event data show
  neither. Campaign (cost) data also has the "Campaign data import
  validation" report [S39221].
- 100% imported means every row was read. 100% match rate means every
  key was found or joined.
- **User data import and event data import show neither number.**
  "% imported and match rate are relevant to cost, item, and custom
  event data import, but are not applicable to user data import or
  event data import" [S39214]. For events, check the report: a row
  of events that cannot be attributed shows the value
  `(unassigned imported)` [S39215].
- Campaign data has its own report: Reports, Data import, Campaign
  data import validation, to compare cost, clicks and impressions
  with the other platform [S39221]. Cost, impressions and clicks are
  reported on the imported dimensions even with a low match rate.
- Quota: 120 uploads a property a day, 1 GB per source [S39214].
- Event rows may take up to 24 hours to appear in reports; a new
  custom dimension needs up to 4 hours first [S39215].
- A low match rate on campaign data usually means the `utm_source`,
  `utm_medium`, `utm_campaign` or date in the file does not equal
  what the site logged, character for character [S39221].

## Purchase de-duplication [S37003][S37002]

| Case | What GA4 does |
|---|---|
| Same ID, same user, repeated `purchase` | counted once |
| Same ID on different orders | later orders dropped |
| `transaction_id=""` | all such purchases merge |
| ID missing | not stated [unverified] |
| `refund` (exact name) | exempt: partial refunds kept |
| Refund under a custom name | later ones discarded |
| Server copy, new ID | inserted and reported |
| Server copy, ID already sent | earlier timestamp kept |

- A missing ID: the pages read do not say what happens; the import
  diagnostic flags "missing transaction ids" [S37002][unverified].
- Different orders sharing one ID are an undercount, not a merge of
  value [S37003].
- Insert only: once an ID is recorded, value and items are never
  updated by a later upload [S37002].
- Multi-source de-duplication (beta, announced 11 December 2026)
  needs a web stream, at least one key event and, with the ID and a
  timestamp, one of `client_id`, GCLID, `user_id` or one user-provided
  field. The event name must equal the chosen key event or the row
  is skipped. An import takes up to 30 minutes and up to 24 hours to
  reach reports [S37002][S37004].
- The pages read give no time window for matching IDs. Never promise
  one; test with a known order (check 1) [unverified].
- BigQuery: imported events are exported, but the export updates on
  a rolling 3 days, so duplicates or new rows may take up to 3 days
  to settle [S37002]. In SQL count `COUNT(DISTINCT
  ecommerce.transaction_id)` against rows after day 4; never trust a
  same-week row count [judgment].

## Checks

1. Test an order: send `purchase` with ID `T-1001` from the tag and
   again from the server with a later timestamp. Done when reports
   show one purchase and the value of the first.
2. Grep the tag for `transaction_id: ''` or a constant; both
   collapse orders. Done when every order has a unique value.
3. Refund: send `refund` (exact name) twice for one ID with partial
   values. Done when both appear.
4. Wrong value in the first send: it cannot be corrected by upload.
   Report the gap with the order ID; do not re-upload [judgment].
