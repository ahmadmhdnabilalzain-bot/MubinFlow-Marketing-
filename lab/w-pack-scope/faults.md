# Planted faults (LEDGER 4on)

Each fault was planted, the tests were seen to fail, the fault was
removed and the tests were seen to pass (18 Dec 2026).

| fault | tests that failed | after removing it |
|---|---|---|
| `packsInScope` keeps every pack (filter dropped) | `pack-scope.test.ts`: website-only gives no social or out-of-home pack; shows the model only the packs in scope (2 of 6) | 6 of 6 pass |
| `org/pack-services.json` without `taste`, and `ffmpeg` naming an unknown service | `tools/pack-services.test.mjs` (3 of 3) | 3 of 3 pass |
