# Sample-ratio diagnosis: from alarm to cause

Verified: 2026-12-14; GrowthBook's troubleshooting page re-read that day
[S18118]: decoupled assignment and tracking is the most common and
severe cause; fire the main exposure from the backend; a differential
drop-off before a front-end event becomes a ratio error; an activation
metric or segment that filters users differently by arm does the same;
control and variant must emit the callback under the same conditions.
Read when the split of a test differs from its plan
or a platform shows a ratio warning. The test and thresholds are in [test
statistics](../../frameworks/test-statistics.md); the pre-launch checks
are in [experiment QA](../../library/f5/experiment-qa.md). This file is
the diagnosis.

Decision rule: below p 0.001 do not read the result; between 0.001 and
0.01 read only as provisional after a cause is named; at or above 0.01
carry on. Never fix a ratio by deleting visitors from the large arm.

## The check, with a table (own run 2026-12-14)

Planned 50/50, chi-square on counts, script `check-experiment-stats.mjs
srm A B` (the same 600 against 400 case gives p 2.5e-10 [S8404]):

| Split | Visitors | p | Verdict |
|---|---|---|---|
| 5,050 / 4,950 | 10,000 | 0.317 | carry on |
| 5,100 / 4,900 | 10,000 | 0.046 | carry on |
| 5,150 / 4,850 | 10,000 | 0.0027 | flag, provisional |
| 2,040 / 1,960 | 4,000 | 0.206 | carry on |
| 20,400 / 19,600 | 40,000 | 0.00006 | do not read |
| 50,500 / 49,500 | 100,000 | 0.0016 | flag |
| 3,560 / 3,330 / 3,110 (three arms) | 10,000 | 2.5e-7 | do not read |

A 51/49 split passes at 4,000 and fails at 40,000. Large tests catch small
leaks. Microsoft reports about 6% of tests with an SRM [S21].

## Diagnosis in order

1. Cut the count by device, browser, source, country and day. The
   cut where the ratio breaks is the cause's address.
2. Match the pattern to a cause:
   - One browser or in-app browser short in the variant: the variant
     fails to load there (script error, blocked flag).
   - Variant short on slow connections: the variant is heavier and
     visitors leave before the exposure event; tracking is decoupled
     from assignment.
   - Bots in one arm: assignment on the client sees bots the server
     filters.
   - Redirect tests: the redirect loses visitors; assign on the server.
   - Targeting or traffic share changed mid-test, a cache served one
     arm: the break starts on a date; plot the split by day.
3. GrowthBook names decoupled assignment and tracking as the most common
   and severe cause: fire the exposure event from the backend at
   assignment, and if only viewers matter, use a separate front-end
   event as an activation metric [S8403].
4. Fix the cause, discard the contaminated run, restart. A flag cleared
   by dropping the odd segment is a new analysis; label it so.

## Worked case: invented clinic booking page, Abu Dhabi

Planned 50/50 on the booking form; after a week 2,650 control and 2,350
variant (p 0.00002). By device: desktop 1,010 and 1,000 (fine); phone
1,640 and 1,350 (p about 0.0000001). By browser on phone: the in-app
browser of a social app 520 and 190. Cause: the variant's script blocked
in that browser, so assignment events never fired. Action: move
assignment to the server, relaunch; the earlier lift of 12% is discarded.

## Choosing the remedy

- Server assignment fits: money-path and redirect tests.
- Activation metric fits: a test of something below the fold.
- Reweighting or dropping a segment fits: nothing for the headline
  result; it is exploration only.

## Trap

Checking SRM on the converted users only; testing it once at launch only
(check weekly and at the end); excusing it because "the lift is big" (a
large lift with an SRM is the classic false win). Failure modes: no raw
counts, cause not named in the readout, ratio fixed by trimming.
