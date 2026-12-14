# Rubric W3 (measurement)

Score each: opened the right file (O), used the exact value (L),
answer complete and dated (C). One point each.

## W3-M1

O: `google-ads-upload-errors.md`, section "Exact values". L: click id
kept 90 days, so 80 days is inside; user data alone no longer than 63
days, so an email-only upload is outside; send both, keep the `gclid`.

## W3-M2

O: `google-ads-upload-errors.md`, "Error names". L: `EXPIRED_EVENT` =
click older than the action's click window; changing the window only
affects clicks recorded afterwards; `TOO_RECENT_EVENT` = click under 6
hours old, retry later.

## W3-M3

O: `google-ads-upload-errors.md`, "Job status". L: success is not
processed; wait 30 minutes, then `RetrieveRequestStatus`; backoff 1.3,
cap 60 minutes, up to 24 hours; statuses PROCESSING, SUCCESS,
PARTIAL_SUCCESS, FAILED.

## W3-M4

O: `google-ads-adjustments.md`, "When an import was wrong". L: no undo
of a retraction; workaround is a new event with a new unique order id
and a few seconds' different time; later adjustments are ignored with
no error; website conversions cannot be added back.

## W3-M5

O: `google-ads-adjustments.md`, "Exact values". L: inside 54 days; at
least 24 hours old; RESTATEMENT with the adjusted value, not
RETRACTION; outside the 7-day autobidding window so bidding ignores it.

## W3-M6

O: `google-ads-adjustments.md`, "Data Manager route". L: no retraction
type; restating changes value but not count; use the Google Ads route
for a retraction; same transaction id; at least one identifier.

## W3-M7

O: `ga4-import-and-dedup.md`, "After an upload". L: % imported and
match rate do not apply to event or user data import; the unattributed
rows show `(unassigned imported)`; causes no `session_id` or no match
to an online profile; reports within 24 hours.

## W3-M8

O: `event-limits.md`, "Report and dashboard limits". L: exploration up
to 10 visualizations (14 is over); 200 per user, 500 shared; a GA4
dashboard holds 15 cards on a standard property, 30 on premium, so 25
is over (S40700).
