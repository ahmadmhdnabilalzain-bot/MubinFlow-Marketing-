# w-cd-gemini: the creative director on gemini-4-carbon

Live, 16 Dec 2026, through the real runner and the Google relay.

- `run.mts` the creative director (real agent file, pack search, step
  tools), a repo picture (`lab/landing-concepts/c1.jpg`) returned by
  `artifact_read` as an image, run twice. `run/` holds the events.
- `vision.mts` a cheap check that the picture really reaches the
  model; `vision/vision.json` holds the answer.
- `faults.md` the four planted faults and their failures.
- `jobs/internal/INT-cd-gemini/usage.jsonl` the metered calls.

## What the runs show

- Both runs reached `gemini-4-carbon`; the model called
  `artifact_read` (picture came back), `knowledge_search`
  (creative-director pack) and `read` of
  `creative-director/frameworks/critique-method.md`.
- The cache: run 1 read 29148 tokens from it, run 2 read 82167
  (`cacheReadTokens` of the end event). The second run reads the cache.
- Vision: `vision/vision.json`: the model describes carved stone
  channels feeding two of eight oval basins, sand stone and turquoise
  water, no text. That is what c1.jpg shows.
- Run 3 (after the lead raised the cap to USD 2.00 and the per-run
  limit to 0.80, and after cached tokens were priced from Google's
  page: USD 0.20 per million for gemini-4-carbon, read 2026-12-16 at
  https://aistudio.google.com/docs/pricing): a FINISHED answer
  (`run/run-3.jsonl`, `run/result-3.json`). It names the order of
  judgement from `creative-director/frameworks/critique-method.md`,
  and describes the picture truly: overhead limestone slab, inlet
  channel top right, header trough, eight oval basins in two rows, the
  two upper-left basins holding turquoise water, no text. 5 turns,
  130454 cached tokens read, cost USD 0.2944.
- Runs 1 and 2 were stopped by a 0.40 per-run limit before a final
  message; they are kept as the first attempts.

## Metered usage (job INT-cd-gemini, cap USD 1.00)

| time | step | tokens in | tokens out | USD |
|---|---|---|---|---|
| 02:20:03 | client-brief | 28032 | 272 | 0.117568 |
| 02:20:13 | client-brief | 30301 | 389 | 0.128984 |
| 02:20:31 | client-brief | 31914 | 1354 | 0.154736 |
| 02:20:38 | client-brief | 28032 | 297 | 0.118068 |
| 02:20:44 | client-brief | 30291 | 152 | 0.124204 |
| 02:21:05 | client-brief | 31445 | 1478 | 0.15534 |
| 02:21:14 | client-brief | 32975 | 549 | 0.14288 |
| 02:22:02 | vision-check | 108 | 13 | 0.000692 |
| 02:22:07 | vision-check | 1261 | 46 | 0.005964 |
| 02:37:59 | client-brief | 28032 | 276 | 0.117648 |
| 02:38:07 | client-brief | 30084 | 348 | 0.024522 |
| 02:38:17 | client-brief | 33182 | 450 | 0.031791 |
| 02:38:40 | client-brief | 43343 | 1561 | 0.078497 |
| 02:38:52 | client-brief | 44956 | 952 | 0.041947 |

Total of the lines: USD 1.2428 of the cap of USD 2.00. Lines up to 02:22 were metered with cached tokens at the input price (before the cached row); run 3 used the cached row.

The call at 02:21:14 was sent after the run was stopped: the session did not check the stop signal first. Fixed (test "sends nothing once the run is stopped").
