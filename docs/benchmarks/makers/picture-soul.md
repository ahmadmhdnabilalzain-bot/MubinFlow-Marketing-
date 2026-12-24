# Soul (Higgsfield): what is stated

Read on 2026-12-11 from Higgsfield's read-only connector catalogue
(models list) and docs.higgsfield.ai (overview page). Soul is
Higgsfield's own model, so there is no separate maker. A fact the pages
do not state is marked "not found". Nothing was generated.

Record only. We make pictures with Nano Banana 3, Flux 3.1 or Muse Image 2,
lay lettering by code.
Make a still at the size needed. Upscale only a finished still, for print past
the model's largest size, last, inventing no detail; never a face or a film.
Soul is not one of ours.

## Models

- `soul_2` and `soul_v2`: both "Higgsfield Soul 2.0", realistic UGC,
  fashion editorial and character work. Host purpose line: only for a
  new photorealistic person made from text; not objects, animals, type,
  edits, or keeping a face from a reference.
- `soul_cinematic` (Soul Cinema): cinema stills and concept art.
- `soul_cast` (consistent character identity) and `soul_location`
  (environments) are also listed.

## Fields (catalogue schema)

- Soul 2.0: `quality` 1.5k or 2k (default 2k); `style_id` (a curated
  style UUID from the preset catalogue; works with `soul_id` but not
  with reference images); `soul_id` (a trained character id); one
  optional image. Ratios 1:1, 16:9, 9:16, 4:3, 3:4, 3:2, 2:3.
- Soul Cinema: `quality` 1.5k or 2k; `soul_id`; one optional image.
  Ratios 1:1, 4:3, 3:4, 16:9, 9:16, 3:2, 2:3, 21:9.
- Soul Cast: `budget` 10 to 500 (default 50); 16:9 only; no media.
- Soul Location: no parameters; ratios from 1:1 to 21:9 and 9:21.
- Resolution tiers 4K or 8K: none on Soul. Seed: not found.

## Direct API

- The docs show Soul V2 at `https://api.higgsfield.ai/higgsfield-ai/
  soul/v2/standard`, a POST with a `prompt` field, key id and secret
  in an `Authorization: Key id:secret` header, and an asynchronous
  reply with `request_id`, `status_url` and `cancel_url`. Output files
  stay available at least seven days.
- Further body fields for Soul on the API (quality, style, soul id,
  ratio): not found; the model pages in the docs did not load for a
  plain fetch. Needs the console schema before any adapter.

## Text and Arabic

- Stated tags are portrait, fashion, editorial, UGC. Nothing on text
  rendering, Arabic or right-to-left. Do not use Soul for type.

## Prices

- Credits at defaults seen in our study: Soul 2.0 0.125 (3:4, 2k) and
  Soul Cinema 0.125 (16:9, 2k) (`higgsfield/credits-at-defaults.md`).
  Dollar price per image: not found.
