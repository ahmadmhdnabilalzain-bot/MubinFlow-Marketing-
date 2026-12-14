# Example: a restore drill log for Najma Studio

Verified: 2026-12-14

An invented Abu Dhabi agency keeps client files and a billing export
in one restic repository. The managing director set a recovery point
of 24 hours and a recovery time of 120 minutes (see the
[restore drill](restore-and-recovery-drill.md)).

## Log (log.json, as read by `scripts/restore-check.mjs`)

```json
{"now":"2026-12-14T08:00:00Z","rpoHours":24,"rtoMinutes":120,
"backups":[{"at":"2026-12-14T02:00:00Z","ok":true}],
"drills":[{"at":"2026-11-20T10:00:00Z","ok":true,"minutes":95}]}
```

Run on 14 December 2026: the script prints `OK`: the newest good
backup is 6 hours old and the last passing restore took 95 minutes.

## The same log 13 weeks later with no new drill

Setting `now` to 2027-02-20 at 08:00 and the newest backup to the same
day at 02:00 gives
`FIX: last passing restore test 91 days ago, limit 90`. The fix is a
drill, not a note: restore into a scratch folder, time it, compare, log.

## What the operations manager does

Book the drill in the calendar; run it from the runbook only; record
what the runbook missed (here, the restored folder lands under the
target as `src`); fix the runbook the same day; send the managing
director one line: "Restore passed, 95 min against 120."
