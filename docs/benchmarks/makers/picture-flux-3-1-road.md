# Flux 3.1 on fal: fields, sizes and price

Read 2026-12-24 from fal's two endpoint pages and OpenAPI schemas, and
Black Forest Labs' FLUX 3.1 pages. `official` = the maker's or fal's page
says it; `reported` = our own tests or practice. Writing:
[picture-flux-3-1.md](picture-flux-3-1.md).

## Fields on fal

- Official: endpoints `blackforestlabs/flux-3.1/text-to-image` and
  `.../edit-image`.
- Official: `prompt` is required; fal states no length limit.
- Official: edit needs `image_urls`, 1 to 10, in "image 1" order.
- Official: `aspect_ratio` is auto, 21:9, 2:1, 16:9, 3:2, 7:5, 4:3, 5:4,
  1:1, 4:5, 3:4, 5:7, 2:3, 9:16 or 1:2; default auto. Auto follows the
  first reference. No 9:21 on fal.
- Official: `resolution` is 1k (default), 2k or 4k.
- Official: `enable_prompt_expansion` is false by default.
- Official: `safety_tolerance` 0 (strictest) to 4, default 2.
- Official: `output_format` jpeg (default) or png.
- Official: `sync_mode` returns a data address and keeps no history;
  default false. `version` accepts "latest" only.
- Official: fal takes no seed, no negative prompt, no mask, no width or
  height, no web grounding and no fast or quality mode; Black Forest
  Labs' own API has some of these, we do not call it.

## Boxes

- Official: `bounding_boxes`, at most 32, coordinates 0 to 1 from the top
  left as `x_min`, `y_min`, `x_max`, `y_max`.
- Official: a text-to-image box has a `description` (500 characters at
  most), a `box`, and an optional `label` (letters, digits, `_`, starting
  with a letter, 64 at most).
- Official: an edit box places a new object with `box`, or moves one with
  `source_image_index` (from 0), `source_box` and `target_box`; no
  `target_box` removes it; a box the prompt does not name is added.
- Official: write `<label>` in the prompt to tie a box to its words.

## Sizes and references

- Official: the maker's 1k, 2k and 4k match the pixel area of a 1024,
  2048 and 4096 square.
- Official: each reference at least 256 pixels a side; fal shrinks larger
  ones to 4 megapixels at most, keeping the shape.

## Price

- Official: USD 0.03 a picture at 1k, 0.06 at 2k and 0.28 at 4k; the
  ratio and the number of references do not change it.
