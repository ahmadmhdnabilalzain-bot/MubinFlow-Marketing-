# The product's adapter

Verified: 2026-12-14 against the repository files named below.

Read this when a request sheet is refused, a field is not sent, or a
price looks stale. Files: `packages/media-gen/src/higgsfield.ts`,
`higgsfield-files.ts`, `higgsfield-plan.ts`, `hf-*.ts`,
`prices-hf-*.ts`, `queue-film.ts`. No key or address of a relay is
recorded here.

## What it does today

1. `whyNot` refuses a model with no developer page, a model whose
   page needs a field the sheet cannot carry, and a kind mismatch
   (a picture asked of a film model, or film kinds other than text,
   first frame, first and last frame, references).
2. `planHiggsfield` builds the body: `prompt`, `duration`,
   `resolution`, `aspect_ratio`, `seed`, `generate_audio` or `sound`,
   first and last frame fields, and a reference list.
3. Resolution tier: the smallest listed tier that holds the ask, by
   short edge for `p` tiers, long edge for `K` tiers with 1K read as
   1024 (an assumption); aspect ratio must match a listed ratio
   within one per cent, else refused.
4. Length must be inside the page's range or in its list.
5. Cost cap: from the price table; rows marked as a starting rate
   need the host's `higgsfieldFromMultiple` of at least 1.
6. References are uploaded first through `files/generate-upload-url`
   (the key goes only to the Higgsfield address, never the storage
   address), then planned again with the public URLs.
7. A quote is read from `POST /estimate/<id>`; if it exceeds the cap
   nothing is made. The quote is stored as cost, basis "quote".
8. Submit with a fresh `Idempotency-Key` and `Hf-Expires-After`
   (3600, the page's floor; the host may set `keepSeconds` higher, never
   lower); poll the `status_url` (3 s for pictures, 5 s for film);
   `failed`, `nsfw` and `canceled` are failures; the file is taken
   from `video.url` or the first image
   that has an address (an errored slot in a batch is skipped).
9. The mark note records the Terms section on watermarks and C2PA.

## What it does not support yet

- Fields: `bitrate_mode`, `output_format` (mov), `negative_prompt`,
  `batch_size`, camera and style enums of Cinema Studio, `era`,
  `light`, Ads Studio fields (`target_audience`, `niche`,
  `language`), `colors` and `background_color` of Recraft, style
  strength of Soul. Only the nine fields above are filled [S14][S27].
- Several images from one request: one file is kept. The planner
  never sends `batch_size`, so one image is asked and paid for; a
  batch of 8 would pay for 8 and keep one [S29], hence stays refused.
- Edit and extend: the planner refuses the kinds `film-edit`,
  `film-extend`, `film-motion`, `film-swap` and `train`: Seedance 2.5
  video-edit and video-extend and Soul ID are not planned. Genjutsu has
  its own file, `hf-tool-genjutsu.ts` (below).
- Reference video and audio: the planner has slots for a first frame,
  a last frame and a picture list only (`Slot` in `higgsfield-plan.ts`).
- Webhooks: the planner still polls and sends no `hf_webhook`; the
  receiving side exists (below).
- Output URL kinds other than video and images (mov, zip).
- The cost cap for "from" rows is only as good as the multiple the
  host sets; the quote step is the guard.
- The model's own `seed` is absent on Seedance 2.5, so reruns differ.

## Code added since the first reading (read 2026-12-14)

- `hf-tool-genjutsu.ts`: motion transfer, object swap and restyle on
  the public API, fields from the Genjutsu pages of 2026-12-11; public
  https video and pictures only (upload first); output follows the
  source, trimmed to 30 s; the quote, not a rate, is what is planned
  on. Only a person who agreed to appear may be swapped in.
- `hook-verify.ts`, `hook-receive.ts`, `hook-parse.ts`: the receiver
  for a signed finished-job callback: it checks the Standard Webhooks
  headers on the raw body, drops a repeat, and hands the result to the
  same `settle` as polling; whichever of callback and poll settles
  first wins. A bad signature or body is a 4xx, never retried; a 5xx
  only if our own hand-off failed. Polling stays the fallback.
- `retain-higgsfield.ts` and `retain-*.ts`: the deletion call
  `DELETE /requests/{request_id}` and the retention record.
- `hf-tool-index.ts`: which tools have an adapter and which are
  connector only; only the three Genjutsu workflows are on the public
  API. The apps and presets files in this pack rest on the connector.
- `hf-happy-wan.ts`: a typed request for Happy Wan, not wired to a
  paid call because the public docs do not list the model.
- `lipsync-plan.ts`: plans a script as clips a lip-sync model can
  hold; pure planning, no call.

## Choosing

- A Genjutsu brief: the Genjutsu file, quoted first; a person swapped
  in needs their agreement on record.
- A new model with no public page: connector only; no adapter and no
  call until the page exists.
- Callback or poll for a batch: both are present; the receiver makes
  the callback the fast path and keeps the poll as the safety net.

## Pitfalls

- A price table older than the host's maximum age makes estimate and
  generate refuse; read the pages and move the date.
- Tier rounding can pick 1080p for a 1000-pixel ask; ask in tier
  terms (720, 1080) to avoid paying for the next tier.
- `Hf-Expires-After: 3600` means files vanish an hour after finish:
  the adapter must download before then; a stalled job is lost.
- Routing rows (`hf-routing.ts`) rest on rankings read on 2026-12-06,
  marked "not yet our own test" (choosing-a-model.md).
