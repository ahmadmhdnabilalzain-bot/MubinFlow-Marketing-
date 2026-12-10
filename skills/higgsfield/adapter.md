# The product's adapter

Verified: 2026-12-10 against the repository files named below.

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
- Edit and extend: the kinds `film-edit`, `film-extend`,
  `film-motion`, `film-swap`, `train` are refused. That covers
  Seedance 2.5 video-edit and video-extend, Genjutsu and Soul ID.
- Reference video and audio: the planner has slots for a first frame,
  a last frame and a picture list only (`Slot` in `higgsfield-plan.ts`).
- Webhooks: polling only; no `hf_webhook`.
- Output URL kinds other than video and images (mov, zip).
- The cost cap for "from" rows is only as good as the multiple the
  host sets; the quote step is the guard.
- The model's own `seed` is absent on Seedance 2.5, so reruns differ.

## Pitfalls

- A price table older than the host's maximum age makes estimate and
  generate refuse; read the pages and move the date.
- Tier rounding can pick 1080p for a 1000-pixel ask; ask in tier
  terms (720, 1080) to avoid paying for the next tier.
- `Hf-Expires-After: 3600` means files vanish an hour after finish:
  the adapter must download before then; a stalled job is lost.
- Routing rows (`hf-routing.ts`) rest on rankings read on 2026-12-06,
  marked "not yet our own test" (choosing-a-model.md).
