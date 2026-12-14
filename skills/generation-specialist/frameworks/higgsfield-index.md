# Higgsfield: pick the model, then the recipe

Verified: 2026-12-10

Read this first when a plan row names a Higgsfield model or tool. It
routes to one recipe per family. Facts for each model (modes, inputs,
ranges, price, "pick when", "never for") live in
`docs/benchmarks/higgsfield/` [S92]; samples with shot lists are beside
them [S89]. The bar is the owner's reference film
(https://higgsfield.ai/s/d1NjFzX9VVY) and
[sample patterns](sample-patterns.md).
The vendor's own repository recipes are in the
[cookbook](higgsfield-cookbook.md) (parts 1 to 4); this folder adds
only what the live catalogue and the public samples show and flags where
they differ.

## Pick the model

- Real product or person held true, up to 30 s, with sound, edit or
  extend: Seedance 2.5 ([recipe](higgsfield-recipe-seedance.md)).
- 30 to 45 s, six to nine shots, one cast, one pass: Happy Wan
  ([recipe](higgsfield-recipe-happy-wan.md)).
- Camera body, lens, era, light and grade by menu: Cinema Studio 4.0 or
  3.5; keyframes in order or held elements: Kling 4.0; motion transfer:
  Kling 3.0 Motion Control or Genjutsu
  ([recipe](higgsfield-recipe-cinema-kling.md)).
- A seed that repeats at 1080p, shadow or paper looks, drone tours,
  short sound-led clips: MAGI-2, MiniMax H3, Kling Turbo, Veo 3.1
  ([recipe](higgsfield-recipe-other-video.md)).
- Any still: GPT Image 2.6 by default; Soul 2.0 only for a new
  photoreal person; Seedream 5.5 for sheets and strict edits; Recraft
  only for vectors ([recipe](higgsfield-recipe-pictures.md)).
- Fix, move, relight, enlarge, reframe, swap, voice, lip-sync:
  [tools recipe](higgsfield-recipe-tools-edit.md).
- By piece type: [piece types](higgsfield-recipe-piece-types.md).

## The host's own ranking

Higgsfield's blind-vote Arena ranks video Happy Wan 1204, Seedance 2.5
1145, Seedance 2.0 1041, MAGI-2 1037, Wan 3.0 966, FLUX 3.1 Video 911,
Kling 4.0 886, MiniMax H3 810; pictures Seedream 5.5 and Nano Banana 3
first, GPT Image 2.6 fifth (`docs/benchmarks/higgsfield/arena.md`).
One board, run by the seller, one prompt per vote, modes not split.
Routing notes (lead's decisions, 2026-12-11):

- Happy Wan is the first model to prove for a piece with no held real
  product and for a sequence over 30 s. It becomes the default only
  when a dated source and our free checks support it; no proof clip.
- Pictures: GPT Image 2.6 stays for product fidelity, exact text and
  edits. Seedream 5.5 and Nano Banana 3 are candidates to prove for
  looks-led stills.
- No 4K unless a client asks in writing (LEDGER 4dc); Seedance 2.5 at 4K
  stays unproven [S93][judgment].

## Rules that hold for every model

1. Mode first, then settings, then the prompt; settings are fields, not
   words (ratio, resolution, duration, sound).
2. No drafts: render once with the chosen model at delivery size; the
   first shot of a long sequence is a delivery shot, never a proof.
3. Name the sound; name what must not appear; no words, logos or Arabic
   from a model.
4. Write the design as visible parts and repeat it; reference roles
   named; compare first and last frame to the reference.
5. Never use Flash, Lite, Mini, Draft or Auto on a client shot.
6. Say "not proven" where the pages disagree (Seedance 2.5 and 4K) and
   test before promising.
7. A model with one or two public samples is a hint, not a ranking.

## Where the live catalogue differs from the cookbook (read 2026-12-10)

- Seedance 2.5 and 4K (one statement, in every file): the API pages
  list 480p, 720p, 1080p; the connector schema and the app changelog
  (4K added 2026-11-11) list `4k`; the pages disagree, so 4K is
  unproven. Never set it unless the client asks in writing
  (`LEDGER.md` 4dc), and then only after a dated source settles that
  door, not a proof clip [S92][S91].
- Seedance 2.5 480p: on the connector it always makes a draft. This
  pack does not use 480p, drafts or Flash on client work (4db).
- Happy Wan: the ratio is a field (it worked for 21:9); the prompt line
  alone did not set the frame in the owner's reference [S88][S89].
- Cinema Studio 3.5 defaults the prompt language to `zh`: always set
  `prompt_language` explicitly.
- Property Studio, Ad Multiplier and DTC Ads models are not general
  models; they run only in their flows.

## Choosing

Pick the route by the job, then open one recipe:

- A film shot: the Seedance family first ([cookbook 2](
  higgsfield-cookbook-2.md)); Kling or Veo when the table says
  Seedance is not the tool.
- A still set or one poster: the picture recipes
  ([pictures](higgsfield-recipe-pictures.md)).
- Sound, 3D, ads, listing cards, a trained person: [cookbook 3](
  higgsfield-cookbook-3.md); check each tool's own rules first.
- A failing take or an error: [cookbook 4](higgsfield-cookbook-4.md).
- Near alternative: pick the model by rank. Rank is a general board;
  the host's `purpose` line and the live catalogue decide (`model-
  facts.md`).

## Decision rule

Open the index, pick one recipe, and re-read the live catalogue for
that model before the plan names a field. Where the cookbook and the
live catalogue differ, the catalogue wins.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Limits and queue: concurrency is set per account and per model; a request
  over it is still accepted and waits as queued. The waiting queue is a
  multiple of concurrency and each output of a batch counts alone; when full,
  a new request is refused with 429 and Retry-After, and nothing is created or
  charged. A 503 with code admission_control_unavailable is retryable
  [S16400].
- Idempotency-Key: 1 to 255 visible ASCII characters, a UUID is advised. Reuse
  it only with the same endpoint, body, webhook and Hf-Expires-After; array
  order and null fields count. A changed body is 422; do not mint a new key to
  get round that. A replay returns the first request_id and may say queued
  after the job finished: read status_url [S16402].
- Inputs: a presigned upload URL lasts one hour; allowed types are JPEG, PNG,
  WebP, GIF, WAV and MP4, and the type must match the one the URL was made
  for; never send the API key to the storage URL. The Authorization header
  carries the key id and secret; the old hf-api-key headers still work
  [S16404].
