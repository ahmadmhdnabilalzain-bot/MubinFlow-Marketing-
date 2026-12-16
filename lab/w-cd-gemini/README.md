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
- NOT shown: a finished creative-director answer. My own per-run limit
  (USD 0.40) stopped both runs before the final message, and the
  job's cap of USD 1.00 is spent. One agent turn costs about USD 0.12
  to 0.15 because the system prompt and tools are about 28000 tokens,
  and the gateway and this session price a cached token as a full
  input token (the price table has no cached row).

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

Total of the lines: USD 0.9484.

The last `client-brief` line (02:21:14) was a call sent after the run
was stopped: the session did not check the stop signal before sending.
Fixed since (test "sends nothing once the run is stopped").
