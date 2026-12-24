# Nano Banana 3 on fal: endpoints, fields, sizes and price

Read 2026-12-24 from fal's eight endpoint pages and guide, and Google's
model, image generation and pricing pages. `official` = the maker's or
fal's page says it; `reported` = our own tests or practice. Writing:
[picture-nano-banana-3.md](picture-nano-banana-3.md).

## Endpoints and required input

- Official: `google/nano-banana-3` (`prompt`, 3 to 50,000 characters);
  `/edit` (`prompt` with pictures, a video or a PDF).
- Official: `/upsample` (1 to 14 pictures, no prompt), `/segment` and
  `/dense-perception` and `/layer-decomposition` (one `image_url`).
- Official: `/svg-layering` (`prompt`, up to 14 pictures); `/video-to-image`
  (`prompt` and `video_url`).

## Fields

- Official: `num_images` 1 to 4, default 1; `seed`; `output_format` png
  (default), jpeg or webp.
- Official: `resolution` 1K (default), 2K, 4K or 8K; upsample 2K, 4K, 8K.
- Official: `aspect_ratio` auto (default), 21:9, 16:9, 3:2, 4:3, 5:4,
  1:1, 4:5, 3:4, 2:3, 9:16, 4:1, 1:4, 8:1, 1:8; fal takes no other.
- Official: `background` auto, transparent or opaque; transparent needs
  png and jpeg with it is refused.
- Official: `thinking_level` minimal, medium (default) or high; high is
  the default for layers and perception; minimal drafts.
- Official: `limit_generations` default true: one picture a round.
- Official: `safety_tolerance` "1" to "6", default "4"; `system_prompt` up
  to 50,000 characters; `sync_mode` default false.
- Official: `enable_web_search` and `enable_image_search` default false.
- Official: edit also takes `image_size` (512x512 to 2048x2048 area, 1:8
  to 8:1, overrides resolution and ratio), `mask_url`, `video_url` and
  `pdf_url` (15 MB each).
- Official: `mask_url` is a binary PNG the size of the first picture:
  white edits, black stays; not with `image_size`.
- Official: layer count `num_layers` 3 to 6, default 4, or a `layers`
  list; dense `task` is instance_segmentation, metric_depth or
  surface_normals; segment takes `objects`, `marked_image_url` and
  `placement` original or centered.
- Official: temperature, top_p and max_output_tokens are not for image
  calls.

## Sizes

- Official: tiers are by area: 8K at 16:9 is 10880x6120; native pictures
  are 1K and 2K, 4K and 8K come by upscaling.
- Official: upscaling inputs: 16 to 16,384 px a side, at most 8192x8192,
  1:8 to 8:1; 8K needs a 2K input.
- Official: 4K and 8K at high thinking take minutes; wait 300 seconds or
  more.

## Price and marks

- Official: fal per million tokens: input 1.764, text and thinking out
  8.823, picture out 35.294 US dollars.
- Official: a 1K picture's output is about USD 0.040, 8K about 0.400.
- Official: Google direct per picture: 1K 0.0336, 2K 0.0504, 4K 0.113,
  8K 0.3402 US dollars.
- Official: every picture carries an invisible SynthID watermark and
  C2PA content credentials.
