# Planted faults (LEDGER 4on)

Each fault was planted, the tests were seen to fail, the fault was
removed and the tests were seen to pass (18 Dec 2026).

| fault | tests that failed | after removing it |
|---|---|---|
| `packsInScope` keeps every pack (filter dropped) | `pack-scope.test.ts`: website-only gives no social or out-of-home pack; shows the model only the packs in scope (2 of 6) | 6 of 6 pass |
| `org/pack-services.json` without `taste`, and `ffmpeg` naming an unknown service | `tools/pack-services.test.mjs` (3 of 3) | 3 of 3 pass |
| `packsInScope` sets no `hide` (file rows ignored) | `pack-scope.test.ts`: closes the social and ads files of the agent's own pack (1 of 7) | 7 of 7 pass |

# Follow-up live run (files inside the own pack)

Same website-only maker step, rerun after file rows
(`org/pack-file-services.json`) were added: finished in 12 turns, USD
0.0592. packFilesRead held only `web-visuals.md` and
`screens-at-distance.md`; knowledgeHits held no social-carousel,
paid-ads, rimal-carousel or studied-social file. (A first attempt hung
to the 900 s limit with zero turns and zero cost; rerun.)
