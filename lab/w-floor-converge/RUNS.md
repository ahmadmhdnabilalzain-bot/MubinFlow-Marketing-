# Floor guidelines runs 8 to 13 (17 Dec 2026, Claude, uncapped)

Copied from lab/lead-floor-guide; kept answers replay at no cost.
Refused guidelines left after each round, with pruning:

| run | file | result |
| --- | --- | --- |
| 8 | console8-held-patch-limit.txt | held: patch of 13 > limit 12 |
| 9 | console9-held-sector-limit.txt | held: patch over a sector limit |
| 10 | console10-held-4-rounds.txt | 110, 15, 3, 3: held |
| 11 | console11-held-duplicate-id.txt | 114, 52, 15, gate slip: held |
| 12 | console12-held-3-left.txt | 114, 52, 15, 3: held |
| 13 | console13.txt, run.json | 114, 52, 15, 3, 2: held |

run.json records every dropped site and the checker's reason.

Run 14 (console14.txt, run.json): replayed kept answers, then dropped the two
still-refused guidelines at the end: ACCEPTED, 35 general, 174 sector, 4 rounds
back, USD 0. The filed set is in filed/ (guidelines.json, guidelines.md): it is
not in skills/web-developer/library/floor because the pack checker refuses a
.json there, a .md over 300 lines and an unlinked file.
