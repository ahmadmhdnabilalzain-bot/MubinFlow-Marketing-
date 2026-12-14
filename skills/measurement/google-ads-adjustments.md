# Adjusting a recorded Google Ads conversion: retract, restate, undo

Verified: 2026-12-14 on Google's own pages [S39203][S39204][S39205]
[S39206][S39207][S39210][S39211]. The order of steps is the agency's
[judgment]. Upload rules are in [Google Ads conversion upload](
google-ads-conversion-upload.md); error names for uploads are in
[windows, errors and job status](google-ads-upload-errors.md).

Read when a sale is refunded, a booking is cancelled, a lead proves
to be spam, a value was wrong, or an import went wrong and someone
asks whether it can be undone.

## Map

- Lines 19-57: the exact values.
- Lines 58-91: Data Manager route and adjustment error names.
- Lines 92-138: what to do when an import was wrong, in order.

## Exact values

| Item | Value | Source |
|---|---|---|
| Types (API) | RETRACTION, RESTATEMENT, ENHANCEMENT | [S39204] |
| Types (file) | RETRACT, RESTATE | [S39205] |
| Wait | at least 24 hours after the conversion | [S39203] |
| Age limit | 54 days (55 in the FAQ and Hotel ads) | [S39205][S39207] |
| Autobidding | within 7 days of first record | [S39205] |
| Per request | fewer than 2,001 adjustments | [S39203] |
| Not wbraid | `gclid` and `gbraid` only | [S39205] |
| Retraction | count and value both zero | [S39204] |
| Restate to 0 | same as a retraction | [S39205] |
| After retraction | later adjustments ignored, no error | [S39205] |
| Undo a retraction | no undo; see below | [S39205][S39206] |

- Age: plan to 54 days, the figure in both the adjustments article
  and the error `CONVERSION_EXPIRED`. The offline-import FAQ and Hotel
  ads say 55; a day-55 upload is not promised [S39203][S39207].
- Autobidding reads an adjustment made within 7 days of the first
  record; later ones fix reports but bidding ignores them [S39205].
- API types by action: RETRACTION and RESTATEMENT only for actions of
  type SALESFORCE, UPLOAD_CLICK or WEBPAGE; ENHANCEMENT only WEBPAGE
  (`INVALID_CONVERSION_ACTION_TYPE`). Not for type UNKNOWN [S39203].
- Identify the conversion by `order_id` (transaction id). A `gclid`
  with the conversion time works but is less durable; send only one
  of the two (`GCLID_DATE_TIME_PAIR_AND_ORDER_ID_BOTH_SET`). A website
  conversion needs its order id (`MISSING_ORDER_ID_FOR_WEBPAGE`)
  [S39203][S39205].
- Adjustment time: after the conversion time and before the upload
  time. Two adjustments to one conversion: the earlier adjustment time
  is processed first [S39205].
- New conversions and adjustments must go in separate files [S39205].
- A restatement carries the new value, with a currency if it differs;
  a different currency is converted at the daily rate [S39205].
- Set `partial_failure` true on every request [S39205].
- Do not use an order id that holds personal data
  (`ORDER_ID_CONTAINS_PII`) [S39203].

## Data Manager route

For conversions sent through Data Manager [S39210][S39211]:
1. Send `IngestEvents` with the same `transactionId`, destination
   and conversion action; no adjustment type is set.
2. Validation runs first: at least one identifier must be present or
   the request fails with `NO_IDENTIFIERS_PROVIDED`.
3. `conversionValue` and `currency` overwrite; the count stays.
4. `userData` is added only if the original had none; otherwise
   ignored. Send supplemental data within 24 hours.
5. Other fields (the `gclid`) are not updated.
6. An id that matches nothing becomes a new conversion.
7. Store sales and call conversions cannot be adjusted.
8. **No retraction.** "Unlike the Google Ads API, the Data Manager API
   doesn't support conversion retractions" [S39211]. Restating to
   zero here changes value but not the count; do not promise that it
   cancels a sale. For a retraction use the Google Ads route (API,
   file or the Data Manager interface upload sheet) [S39211][judgment].
9. Value updates are off during the 14-day multi-source trial [S39210].

Adjustment errors, Ads API `ConversionAdjustmentUploadError` [S39203]:
- `CONVERSION_EXPIRED`: more than 54 days old.
- `TOO_RECENT_CONVERSION`: under 24 hours old; retry later.
- `CONVERSION_ALREADY_RETRACTED`: adjustment not processed.
- `CONVERSION_NOT_FOUND`: id and action do not match a conversion.
- `TOO_MANY_ADJUSTMENTS`: the conversion hit its adjustment cap.
- `TOO_MANY_ADJUSTMENTS_IN_REQUEST`: send 2,000 or fewer.
- `RESTATEMENT_ALREADY_EXISTS`: same adjustment time used before.
- `MORE_RECENT_RESTATEMENT_FOUND`: a later adjustment time exists.
- `DUPLICATE_ADJUSTMENT_IN_REQUEST`: same time twice in one request.
- `INVALID_CONVERSION_ACTION_TYPE`: see the types above.
- `INVALID_USER_IDENTIFIER`: hash with SHA-256, normalise first.
- `CUSTOMER_NOT_ACCEPTED_CUSTOMER_DATA_TERMS`: accept the terms.

## When an import was wrong: the order of steps

Cannot be undone: a retraction. "Unfortunately, there's no way to
undo this specific action" [S39205]. Restating to zero is the same.
A wrong restatement can be followed by another restatement with a
later adjustment time, within the age limit and the adjustment cap
(`TOO_MANY_ADJUSTMENTS`), so restate first and retract last
[S39203][S39205][judgment].

1. **Stop uploads** of that feed until the cause is known.
2. **Name the fault.** Wrong value: restate. A conversion that should
   never have existed: retract. Duplicate: do nothing; Google does not
   count duplicates, and `DUPLICATE_ORDER_ID` rows were not processed
   [S39202][S39208]. Wrong click id or time: an adjustment cannot
   change them, see step 7.
3. **Check age.** Under 24 hours: wait. Over 54 days: it cannot be
   adjusted; say so and note the report as known-wrong [S39203].
4. **Check the route.** Same route as the original (file or API,
   or Data Manager) [S39211]. Data Manager cannot retract.
5. **Check before you send.** Prefer a restatement to the right
   value over a retraction. Before any retraction read the order id
   and the exact conversion action name (same spelling and capitals)
   back from the account: nothing reverses a retraction [S39205].
6. **Order the rows.** Restatements first in adjustment-time order,
   a retraction last for that conversion; never send a restatement
   after a retraction [S39205].
7. **Wrong identifier or time.** Retract the wrong conversion (if
   retraction is allowed) and send a new conversion with a new unique
   order id and the right click id and time [S39206][judgment].
8. **Undo a retraction.** Only by a new event: re-upload with a
   timestamp a few seconds different (works for offline imports
   counted "every conversion"); with an order id also give a new
   unique order id, for example a `-1` suffix, because the same id is
   rejected as a duplicate. Website conversions cannot be added back
   [S39205][S39206].
9. **Verify.** After 24 hours read the conversion count and value of
   the action; a number that did not move means the adjustment was
   ignored [S39205][judgment]. Keep the result file for 30 days.

Worked case: a Dubai furniture store sent 30 sales through the Ads
API with order ids on day 0. On day 12 two orders (AED 3,000 each)
are returned in full and one is part-refunded (AED 1,200 of AED
3,000). All are 12 days old: over 24 hours, inside 54 days, outside
the 7-day autobidding window, so reports are corrected and bidding
does not learn it. Send two RETRACTION and one RESTATEMENT with an
adjusted value of 1,800, `partial_failure` true, in a file with no
new sales. Read the action 24 hours later: count minus 2, value minus
AED 7,200 [S39203][S39205].
