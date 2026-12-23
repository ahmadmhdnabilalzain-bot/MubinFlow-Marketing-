# Site visitor: live proof (23 December 2026, UTC)

Run with the real tool on rented machines, after the review's fixes.

| Step | Result |
|---|---|
| `start --lane fixcheck` | RTX 5090, ready in 281 s |
| second `start`, same lane | refused: already running |
| `record` 32 s | 31 s written, 1865 frames, sound |
| `fetch` | sum checked, file whole |
| `keep` of that take | kept, one file read back |
| `keep` of a second file under a kept name | refused, first intact |
| `kept` | every row has a sum |
| `stop` with a take not fetched | refused, take named |
| `fetch`, then `stop` | ended |
| machine with a 3 minute idle limit | ended itself |

Not run live: the four-hour limit, a full volume, a lost rental answer and
a boot that hangs. Each has a test on a stand-in machine only.

## Second review (16:15 to 16:30 UTC)

| Step | Result |
|---|---|
| `start` | takes are set to copy to the store by themselves |
| 16 s take, `record off`, no other command | copied, sum checked |
| `status` | nothing left only on the machine |
| `stop` | ended, machine hours written to the spend log |
| `kept fetch` of that take | came back whole |
| store health | the disk reports 626 781 GB; the volume has 20 of 40 GB free |

Not run live: a rental answer lost, two volumes of one name, the 4-hour
and idle ends with a copy running. Each has a test on a stand-in only.

## The store grown to 80 GB (lead's decision)

Only `mf-site-study` was changed, and only its size: 40 to 80 GB. The
other two volumes were left as they were.

| check | result |
|---|---|
| files listed before | 316 (21.52 GB), all with a sum |
| files listed after | 356 (21.72 GB): other lanes added 40 |
| missing or changed | 0 (site, name, size and sum compared) |
| one file fetched back | 58354231 bytes, sha256 as listed |
| free after | 57.9 GB, from the store machine's health |

The volume's keep is now charged once a day, and again only when the
volume has grown that day (it was charged on every use of the store).

## The third review's mends, live (lane proof4)

| step | result |
|---|---|
| start (RTX 4090, the new boot script) | ready in 145 s |
| `status` time left | 223 min: 225 from boot start, less the boot |
| record 12 s, then off | 12 s written; copied to the store by itself |
| `status` after | nothing unfetched, no copy waiting, no error |
| `stop` | ended, USD 0.0496 logged (estimate) |
| old machine that had ended itself | charged from the bill, USD 0.0789 |

Tested on stand-ins only: a failed copy tried again, a part vanishing
while space is counted, a lost rental answer, a second stop.
