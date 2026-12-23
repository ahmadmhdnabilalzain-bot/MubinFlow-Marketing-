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
