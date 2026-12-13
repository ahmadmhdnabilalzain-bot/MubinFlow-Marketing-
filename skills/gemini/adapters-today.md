# The product's adapters

Read from the repository on 2026-12-10: `packages/viewer-av` (the viewer
that watches and hears) and `packages/media-gen` (`google-film.ts`,
`google-image.ts`, `google-common.ts`, `prices-google.ts`). Facts about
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

## Film (`google-film.ts`)

- Model `gemini-omni-1.2-flash` only; 16:9 or 9:16 within 2 percent;
  3 to 15 whole seconds; MP4 only; resolution from the shorter side
  (360p, 720p, 1080p, 4k). 4k is refused unless the request carries
  `fourK`, set only when the client's brief asks for 4K in writing.
- Above 720p it requires `uri` delivery with `store: true`; at 720p and
  below it asks for inline data with `store: false`.
- Up to 6 reference images, sent inline as images before the text.
- Sends `response_format` with type, aspect ratio, resolution and
  duration; `background: false`, `stream: false`.
- Cost: uses reported usage when present (`total_input_tokens`, output
  by modality, thought tokens), else the table (5,792 tokens a second at
  720p, USD 12 per million); records `usage` or `by table`.
- Polls a `uri` film up to timeout over 5 s steps, downloads it; failed
  or empty interactions that still cost are returned as charged.

### Not yet supported (film)

1. Editing and extending: no `previous_interaction_id`, no film input, no
   uploaded footage, no `task` field (`omni-edit-extend.md`) [S1].
2. First-and-last-frame film: references are not given roles; two images
   are references, not frames [S1].
3. Reference videos, `seed`, stored-interaction retrieval, deletion of
   interactions after use [S1][S17][S6].
4. Prompt-level timing or single-shot controls (they live in the prompt).
5. Output checks: no ffprobe of the returned file (resolution, fps,
   audio, duration) is recorded.
6. Rate-limit awareness: the engine does not read the tier; 8 requests a
   minute and 40 a day at Tier 1 can refuse a batch [S7].

## Picture (`google-image.ts`)

- Model `gemini-nano-banana-2.1` only; picks ratio and size from its own
  table; PNG or JPEG; `thinking_level: minimal`, `store: false`; sends a
  dated `api-revision` header.
- Cost from usage when reported, else table (1K 1,120 tokens, 2K 1,680,
  4K 3,780 at USD 30 per million). The 4K size is refused without
  `fourK`, as for film.

### Not yet supported (picture)

1. Nano Banana 3: alpha, layers, masks, 8K, upscaling (`nano-banana.md`)
   [S13].
2. Multi-turn editing with `previous_interaction_id`, thinking above
   `minimal`, search grounding [S13].
3. A size table checked against the documentation: the page's 16:9 1K is
   1344x756 where the code has 1376x768 (`nano-banana.md`) [S13].

## Keeping the code and the pack honest

When a row here is fixed in code, edit this file the same day. When the
price table is re-read, change the date in this file and in
`prices-and-quotas.md`.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
