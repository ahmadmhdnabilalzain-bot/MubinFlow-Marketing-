# Conversion adjustments: restate, retract and the Data Manager route

Verified: 2026-12-14 (undo re-read [S40100][S40101]).
Read for any job that changes a conversion
already recorded in Google Ads: a refund, a cancelled booking, a
corrected order value, a lead that turned out to be spam, or user data
added later. Method rules come after the table.

## Exact values (Google Ads)

- Adjustment types: in a file `RESTATE` (change the value) and
  `RETRACT` (remove the conversion) [S39000]; in the Google Ads API
  the enum names are `RESTATEMENT` and `RETRACTION` (and
  `ENHANCEMENT`) (measurement pack, `google-ads-adjustments.md`,
  S39204, S39205).
- Age limit for reports: 54 days from the first record in the
  adjustments article [S39000]; 55 days in the offline-import FAQ
  [S39002].
- Age limit for bidding: 7 days after the first record; a later
  adjustment is ignored by bidding [S39000][S39001].
- Wait before upload: at least 24 hours after the original conversion
  [S39000].
- Retract: removes the conversion, value 0.00, count drops [S39001].
  Restating to 0 is the same as a retraction [S39001].
- After a retraction: further adjustments are ignored, with no error
  message [S39001].
- Undo: Google says "there's no way to undo this specific action" (a
  retraction, or a restate to 0). A workaround exists: re-upload the
  conversion as a new event [S40100][S40101]. See check 7.
- Two adjustments to one conversion: the earlier adjustment time is
  processed first [S39000].
- Match key: order ID (transaction ID) plus conversion action [S39001].

The two age limits differ by one day between Google's own pages (54 in
the adjustments article, 55 in the offline-import FAQ). Plan to 54
days; a 55th-day upload may work but is not promised. The 7-day figure
governs bidding: a refund adjusted on day 9 corrects reports but does
not teach Smart Bidding [S39000][S39001].

## Exact values (Data Manager API route)

- Method: `IngestEvents`; no adjustment type is sent, the API infers
  it [S39003].
- Match: same `transactionId`, destination and conversion action
  [S39003].
- `conversionValue` and `currency`: overwritten by the new values
  [S39003].
- `userData`: added if the original event had none; otherwise ignored
  [S39003].
- Other fields, such as `adIdentifiers.gclid`: not updated [S39003].
- Retraction: none. The guide lists no retraction type [S39003].
- Unmatched `transactionId`: treated as a new conversion, no error
  [S39003].
- Not adjustable: store sales and call conversions [S39003].
- Error model: fast-fail. One bad event rejects the whole request
  [S39004].
- Error `NO_IDENTIFIERS_PROVIDED`: no ad or user identifier [S39005].
- Error `EVENT_TIME_INVALID`: event outside the acceptable time
  window; the reference gives no day count [S39005].
- Error `TOO_MANY_EVENTS`: over 10,000 events per request [S39005].
- Status check: `RetrieveRequestStatus` with the `request_id`, 30
  minutes after a successful request. Values: `PROCESSING`,
  `SUCCESS`, `FAILED`, and a partial-failure state [S39006].
- `validate_only` requests return no `request_id` to check [S39006].

Send again with every adjustment: the same `transactionId`, the same
conversion action, the new value and currency, and at least one
identifier (a `gclid` in `adIdentifiers`, or `userData`). The API
validates the event before it looks for a match, so an adjustment with
no identifier fails with `NO_IDENTIFIERS_PROVIDED` [S39003]. The
sample code caps a batch at 2,000 events although the error reference
says 10,000; batch at 2,000 [S39005].

## Numbered checks

1. **Age.** Date the original conversion. Over 54 days old: the
   adjustment is out of range; record the loss in the finance sheet
   instead [S39000]. Over 7 days: reports change, bidding does not;
   say so in the note to the client.
2. **Wait.** Hold an upload until 24 hours after the original
   conversion; an earlier one risks an error [S39000].
3. **Route.** Pick the route that made the original: a conversion
   imported through the Google Ads API or a file is adjusted there;
   one sent through Data Manager is adjusted there, same
   `transactionId`.
4. **Retraction.** On the Data Manager route you cannot retract. Use
   the Google Ads route (a sheet or API) for a full retraction, or
   restate to 0 there, which Google treats as a retraction
   [S39001]. A restate to 0 sent through Data Manager changes the
   value but not the count: do not promise it cancels a sale
   (measurement S39211).
5. **Before you retract.** Restate first and retract last; never send
   a restatement after a retraction (measurement S39205). A
   retraction cannot be repeated or edited:
   later adjustments vanish without an error [S39001]. Check the
   order ID and the conversion action name before upload.
6. **Silent failure.** An adjustment sent after a retraction returns
   no error. After the upload, read the Conversions column for the
   action 24 hours later; a value that did not move is a failure.
7. **Undo a retraction.** The retraction itself cannot be reversed
   [S40100]. The workaround is a new event, and the two Google pages
   word it differently, so do both parts [S40100][S40101]:
   a. Conversion has an order ID: give a new unique order ID (suffix
      such as `-1` or `-reupload`) and shift the conversion timestamp
      by a few seconds. The same order ID is rejected as a duplicate,
      even with a changed timestamp [S40101].
   b. No order ID: shift the timestamp by a few seconds [S40101].
   c. The adjustments article ties the workaround to the "every
      conversion" counting setting [S40100]; with "one" the new event
      may not add a second count [judgment]. Read the setting first.
   c2. Limits: the new-event workaround is for offline imports.
      Website conversions cannot be added back (measurement
      `google-ads-adjustments.md`, step 8, S39205, S39206).
   d. Order when a retraction was wrong: stop all other adjustments to
      that order, re-upload the new event, wait 24 hours, read the
      Conversions column, then record the old ID as retracted in the
      finance sheet. The re-upload is a new conversion: its age, the
      7-day bidding limit and the 54-day limit count from its own
      timestamp, not the original [judgment].
8. **Check status.** On Data Manager, wait 30 minutes, then call
   `RetrieveRequestStatus`; do not treat `200 OK` as success [S39006].

Worked case. A clinic books 40 patients through form leads; 6
cancel. Original conversions are 12 days old, value AED 450. Route:
the leads came through Data Manager, so the 6 cannot be retracted
there. Age is inside 54 days, outside 7 days: the reports can be
corrected, bidding will not learn it. Send a restatement to AED 0 on
the Google Ads route, wait 24 hours, check that the count fell by 6,
and record that bidding ignored them. Never promise the client that
Smart Bidding will react to a day-12 correction.

Related: [conversion set-up by platform](../g1/conversion-setup-by-platform.md)
(sending the first conversion), and the measurement pack for GA4 refund
events.
