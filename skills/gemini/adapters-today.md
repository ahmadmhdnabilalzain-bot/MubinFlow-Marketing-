# The product's adapters

Read from the repository on 2026-12-10 and 2026-12-14:
`packages/viewer-av` (the viewer that watches and hears) and
`packages/media-gen` (`google-current-image.ts`,
`google-common.ts`, `prices-google-current.ts`). Facts about
Google are in the other files; this file is what the code does.

## Rules both adapters keep

- One key header (`x-goog-api-key`), read for each call and never kept.
- One call, never repeated; a lost answer after sending is an unknown
  charge and a stop (the engine's rule).
- 401 and 403 are reported as a refused key; other non-2xx statuses give
  the provider's words with the key scrubbed.
- The viewer sends nothing unless the host attests the paid tier and the
  client's record allows it; with no record, nothing leaves.

## The viewer (`viewer-av`)

- Endpoint `POST /v1beta/interactions`; model setting, default
  `gemini-4-hydrogen`; the price table holds Hydrogen and Carbon only, so
  Neon is refused until a row is added.
- Prices are a dated table (read 2026-12-06); older than 30 days it
  refuses to call, so the table goes stale on 5 January 2027 unless
  re-read.
- Film under about 14 MB goes inline, above it through the Files API,
  deleted afterwards; waits up to 60 polls of 5 s for `ACTIVE`; refuses
  films of 3 hours or more or over 2 GB.
- Estimate: 100 tokens a second plus 2,000 prompt tokens plus a full
  output allowance (8,192 by default); ceiling USD 1 per film; timeout
  600 s. Sends `generation_config` with `thinking_level` (`medium`
  unless the host sets `thinkingLevel`) and `max_output_tokens` (the
  same allowance the estimate assumes). Where the answer reports
  `usage`, cost is worked out from it (thinking counted as output) and
  recorded as "usage"; with none, the estimate, "by table".
- Asks every question in one call; JSON is requested in the words of the
  prompt only. `describe` also takes a YouTube address.
- A second `listen` after `watch` costs nothing; `bothViewers` keeps the
  stricter answer per question.

### Not yet supported (viewer)

1. `response_format` with a JSON schema: the code header says no way to
   force JSON was found; the platform now has one (`interactions-api.md`)
   [S16].
2. `system_instruction`: the code says none was found; the field is
   documented [S17].
4. `processing` settings: fps, clips, layers, agentic; `resolution` per
   part (`watch-and-hear.md`) [S4][S11].
6. `seed`, `service_tier` (flex halves the price [S19]), background
   or streaming for long films [S17][S4].
7. Retry with backoff for 429 or 5xx: none; the failure is returned.
8. Neon price row; model drift check on the answer's `model` field.

### Cost of the defaults it does set

The viewer sends `thinking_level: medium` and `max_output_tokens`
8,192, so thinking cannot pass the allowance the estimate assumes
(thinking tokens bill as output [S26]). A host may lower the level for
easy questions; the chosen level is not yet written to the record.
`thinking-and-output.md` recommends a cap of 16,384 output tokens
until measured, low for one-fact checks and never xhigh; raising the
viewer's cap, and its estimate with it, is a later code unit.

## Film and old picture adapters: removed (LEDGER 4pa, 4pc)

`google-film.ts` (Omni) and `google-image.ts` (Nano Banana 2.1) are
gone from the code, with every other film and picture model but the
three of `org/gen-models.json`. Pictures are Nano Banana 3 only, below.

## Keeping the code and the pack honest

When a row here is fixed in code, edit this file the same day. When the
price table is re-read, change the date in this file and in
`prices-and-quotas.md`.

## Code added since the first reading (read 2026-12-14)

In `packages/media-gen/src`, each file's own header says what pages it
was written from and on what date:

- `google-current-image.ts`: Nano Banana 3 (`gemini-nano-banana-3`),
  from the image and pricing pages of 2026-12-11: sizes 1K to 8K (8K
  needs `v1beta` and a client timeout of 300 s or more), 14 ratios,
  thinking minimal, medium or high, up to 14 references, background
  `auto`, `transparent` (png only) or `opaque`, an upscale task of 1
  to 14 images, SynthID on every picture. It refuses a prompt with
  Arabic script (4mn) and records one gap: the input tokens one
  reference costs.
- `prices-google-current.ts`: the paid-tier prices as micros a token,
  read 2026-12-11.
- `stt-gemini.ts`, `stt-compare.ts`, `stt-run.ts`: Gemini
  transcription as a second reading beside Scribe. Audio goes inline
  (20 MB a request including the prompt); word times come back as JSON
  and every time is checked on reading. The comparison reports where
  the two transcripts part; it never picks a winner, and Scribe's
  words are the ones used. Arabic is never sent to it (4mn): the
  Scribe reading stands alone and the check reports "no transcriber for
  Arabic".

## Choosing

- A Veo brief: refuse and use Omni; do not plan a Veo call on this
  key.
- A picture brief needing transparency or 4K: Nano Banana 3 route,
  with the timeout set; for 8K, send the longer timeout and expect it.
- Transcribing a client audio: Scribe first, Gemini as the cross-check
  only where the stakes justify a second paid read (a legal or price
  line); otherwise one reading.
- A price in a plan: the dated table decides; if the table is past 30
  days old the router refuses, so re-read the page and report the
  delta.


Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
