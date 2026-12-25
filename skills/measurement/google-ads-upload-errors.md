# Offline import to Google Ads: windows, errors and job status

Verified: 2026-12-14 on Google's own pages [S39200][S39201][S39202]
[S39207][S39208][S39209][S39212][S39213][S39217]. Routes and
identifiers are in [Google Ads conversion upload](
google-ads-conversion-upload.md); adjustments are in
[adjusting a recorded conversion](google-ads-adjustments.md).

Read when an upload fails, a client asks how old a click or sale may
be, how long a job takes, how often to check it, or what an error
name means. Method rules are the agency's [judgment].

## Map

- Lines 20-56: the exact values (windows, delays, limits).
- Lines 58-129: error names and what they mean.
- Lines 130-164: job status and the diagnostics report.
- Lines 165-180: checks and a worked case.

## Exact values

| Item | Value | Source |
|---|---|---|
| Click id kept | 90 days: a `gclid` older fails | [S39207] |
| Upload with user data | no longer than 63 days | [S39207] |
| Action click window | 1 to 90 days, default 30 | [S39217] |
| New action, wait | 4 to 6 hours (Help); 6 (API) | [S39208][S39202] |
| Click too recent | under 6 hours old: retry | [S39202] |
| Conversion time | after the click, with offset | [S39200] |
| Events per request | at most 2,000 (error at 2,001) | [S39202] |
| `job_id` | integer 1 to 2,147,483,647 | [S39200] |
| `partial_failure` | must be true (API) | [S39200] |
| Stats appear | up to 3 hours, last click | [S39200] |
| Help upload | 24 to 48 hours to process | [S39208] |
| Result files | removed 30 to 60 days later | [S39208] |
| Data Manager events | 2,000 per request | [S39212] |
| Data Manager project | 100,000 a day, 300 a minute | [S39212] |

- The 63-day and 90-day figures are about the age of the click or
  event at upload, not the sale. A deal closed 10 weeks after the
  click (70 days) can go in with a `gclid` and not on user data
  alone [S39207][judgment].
- Which figure binds: the shorter one for the identifier you send.
  If a sale has a `gclid` and a hashed email, the `gclid` rules
  (90 days) decide whether the click is still known [judgment].
- Time stamp, Ads API and file: `yyyy-mm-dd HH:mm:ss+|-HH:mm`; any
  valid zone is accepted, but use the account's zone to match the
  interface [S39200]. File uploads set `Parameters:TimeZone` as a
  zone id ("America/Chicago") or a GMT offset of sign and four
  digits ("-0500", "+0000") [S39208].
- Time stamp, Data Manager: RFC 3339 in `eventTimestamp`, offsets
  other than "Z" accepted, for example `2014-10-02T15:01:23+05:30`
  [S39213]. A UAE office writes `+04:00`.
- Upload an extra day of data each run: a conversion within one day
  of the click may not be recordable yet; duplicates are not counted
  [S39208].

## Error names, as the API spells them

Ads API `ConversionUploadError` (the `conversionUploadError` field of
`partial_failure_error`) [S39201][S39202].

- `EXPIRED_EVENT`:
  click older than the action's click window; use an action with a longer
  window or upload sooner
- `CONVERSION_PRECEDES_EVENT`:
  time before the click; fix the time or zone
- `TOO_RECENT_EVENT`:
  click under 6 hours old; retry after 6 hours
- `TOO_RECENT_CONVERSION_ACTION`:
  action just created; retry in 6 hours
- `NO_CONVERSION_ACTION_FOUND`:
  action not enabled or not reachable from `customer_id`
- `INVALID_CONVERSION_ACTION_TYPE`:
  action type must be `UPLOAD_CLICKS`
- `INVALID_CUSTOMER_FOR_CLICK`:
  click belongs to another account; upload to the conversion customer
- `UNAUTHORIZED_CUSTOMER`:
  click or call is in an account you cannot reach
- `EVENT_NOT_FOUND`:
  click id and customer pair not found, or event not attributed to a click
- `CLICK_NOT_FOUND`:
  no click matched the user data; a warning, ignore unless most rows
- `DUPLICATE_ORDER_ID`:
  same order id twice in one request; not processed
- `ORDER_ID_ALREADY_IN_USE`:
  order id recorded earlier; event not processed
- `DUPLICATE_CLICK_CONVERSION_IN_REQUEST`:
  same click and time twice in one request
- `CLICK_CONVERSION_ALREADY_EXISTS`:
  same click, time and action sent before; ignore on a retry
- `TOO_MANY_CONVERSIONS_IN_REQUEST`:
  2,001 or more; send 2,000 or fewer
- `INVALID_USER_IDENTIFIER`:
  hash with SHA-256 and normalise first
- `INVALID_JOB_ID`:
  `job_id` outside 1 to 2,147,483,647
- `GBRAID_WBRAID_BOTH_SET`:
  send only one of the two
- `VALUE_MUST_BE_UNSET`:
  `custom_variables` or `cart_data` with only `gbraid`/`wbraid`
- `CUSTOMER_NOT_ENABLED_ENHANCED_CONVERSIONS_FOR_LEADS`:
  turn the setting on
- `CUSTOMER_NOT_ACCEPTED_CUSTOMER_DATA_TERMS`:
  accept the customer data terms
- `CUSTOMER_NOT_ALLOWLISTED_FOR_THIS_FEATURE`:
  project had no upload 17 Dec 2025 to 15 Jun 2026
- `EXTERNALLY_ATTRIBUTED_CONVERSION_ACTION_NOT_PERMITTED_WITH_USER_IDENTIFIER`:
  user data with an external attribution action
- `ORDER_ID_CONTAINS_PII`:
  order id holds personal data; remove
- `CUSTOM_VARIABLE_NOT_ENABLED`:
  enable the variable in settings first

- A retry of rows that already succeeded returns
  `CLICK_CONVERSION_ALREADY_EXISTS`; it is safe to ignore
  [S39201].
- `EXPIRED_EVENT`: changing the action's window affects only clicks
  recorded after the change, so it does not rescue an old click
  [S39201].

Data Manager API: a request that fails validation fails whole (fast
fail): fix and resend the entire request. Names seen in diagnostics:
`PROCESSING_ERROR_REASON_DUPLICATE_TRANSACTION_ID`,
`PROCESSING_ERROR_REASON_USER_IDENTIFIER_DECRYPTION_ERROR`,
`PROCESSING_WARNING_REASON_CUSTOM_VARIABLE_NOT_PREDEFINED`,
`NO_IDENTIFIERS_PROVIDED` [S39209][S39210]. An error rejects a
record; a warning means a part of it was ignored [S39209].

## Job status and the diagnostics report

Ads API [S39200]:
1. A success response is not attribution. Read
   `offline_conversion_upload_client_summary` (fields `status`,
   `total_event_count`, `successful_event_count`, `success_rate`,
   `pending_event_count`, `pending_rate`, `last_upload_date_time`,
   `alerts`, `daily_summaries`, `job_summaries`).
2. Set the same `job_id` on every request of one run, so
   `job_summaries` holds one entry per job, not one per request.
3. `CLICK_NOT_FOUND` counts as successful in the summary and shows
   in `alerts` so its rate can be watched.
4. Statistics take up to 3 hours for last click, longer for other
   models; allow 24 to 48 hours before judging a count [S39200][S39208].

Data Manager API [S39209]:
1. Keep the `requestId` from each successful ingest. Status exists
   only for requests that succeeded and had no `validateOnly`.
2. Wait 30 minutes, then send `RetrieveRequestStatus` for each id.
   Processing can take up to 24 hours; some finish in 30 minutes.
3. Repeat with exponential backoff until every destination is
   SUCCESS, PARTIAL_SUCCESS or FAILED (PROCESSING means wait).
4. Page settings: first wait 30 minutes, multiplier 1.3, longest
   gap 60 minutes, stop after 1,440 minutes. Checks fall at 00:30,
   01:09, 01:59, 02:59, then every hour.
5. Check `recordCount` against what you sent; read `errorInfo` and
   `warningInfo` (reason, `recordCount`, `recordIndices`).
6. Resend only corrected records; resending those that succeeded
   adds duplicates or errors.

Help interface (file uploads) [S39208]: Goals, Conversions, Uploads
for the result file with a "Results" column; the "Diagnostics" tab
of the action shows messages such as "No user-provided data
matches". Result files vanish after 30 to 60 days: download them.

## Checks

1. Before upload: click age against 90 days (63 for user data only).
2. After upload: same day read the response; at 30 minutes (Data
   Manager) read status; at 24 to 48 hours compare counts.
3. A rate of `CLICK_NOT_FOUND` above half of the rows is a setup
   fault: tagging, hashing or account mismatch [S39200].
4. Never retry a whole batch for one bad row: use partial failure.

Worked case: a Dubai car showroom uploads 120 closed deals through
Data Manager at 09:00. At 09:30 the first status call returns
PROCESSING for the one destination; at 10:09 it returns
PARTIAL_SUCCESS with 118 records and `DUPLICATE_TRANSACTION_ID` for
the other 2. The job reads `errorInfo`, checks the two records and
resends only those that are different deals under a corrected id.

