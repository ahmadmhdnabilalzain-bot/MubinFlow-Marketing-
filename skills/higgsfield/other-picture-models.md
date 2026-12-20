# Other picture models

> Reference only. Not a route: pictures are made only by Nano Banana 3
> through fal (LEDGER 4pc, 4ud, 4sg). Read this to understand a supplied
> or past output, never to order a picture.

Verified: 2026-12-10

Read this for Recraft V4.1, Qwen Image 3, Ideogram 4.0, Z-Image Turbo
and Grok Image 2.0. Every page below was read today.

## Recraft V4.1 (four forms) [S48]

- The Pro and Utility forms carry the same fields as the plain form,
  each with its single tier [S101][S102][S103].
- Endpoints `recraft/v4.1/text-to-image` (1k only),
  `recraft/v4.1/pro/text-to-image` (2k), `recraft/v4.1/utility/
  text-to-image` (1k) and `recraft/v4.1/utility/pro/text-to-image`
  (2k). Each form accepts one tier; use the other endpoint for the
  other tier.
- Fields read on the plain 1k form: `prompt` 1 to 10,000 characters;
  `resolution` 1k; `aspect_ratio` 14 values (1:1, 2:1, 1:2, 3:2, 2:3,
  4:3, 3:4, 5:4, 4:5, 6:10, 14:10, 10:14, 16:9, 9:16);
  `output_format` jpg (default), png or webp; `colors` an array of
  objects `{"rgb": [R, G, B]}` (integers 0 to 255, exactly three);
  `background_color` one such object. No reference image, seed or
  negative prompt.
- The connector uses a different shape (`#RRGGBB` strings, up to ten)
  [S24]: never copy one into the other.
- Utility forms are cleaner, flatter and more predictable for product
  shots and mockups; vector forms suit logos and icons [S24].
- Console rate USD 0.035 for the plain form [S97].

## Qwen Image 3 edit [S49]

- `alibaba/qwen-image-3/edit`: `prompt` (Chinese or English; Alibaba
  recommends under 4,500 tokens) and `image_urls` 1 to 3 required;
  `resolution` 1k (default) or 2k, PNG output; ten ratios (1:1, 2:3,
  3:2, 3:4, 4:3, 7:9, 9:7, 9:16, 16:9, 21:9); `seed` 0 to
  2,147,483,647; `negative_prompt`.
- `prompt_extend` defaults true and `enable_thinking` defaults true;
  thinking needs prompt extension: to switch enhancement off, set
  both to false. `prompt_extend_mode` accepts only `direct` on edits.
  Enhancement rewrites your words: for exact wording switch it off.
- 2k square output is 1536 by 1536 pixels (as the page states).
- Text-to-image `alibaba/qwen-image-3/text-to-image` [S104]: same
  fields, no references; `prompt_extend_mode` accepts `direct` or
  `agent` (agent is text-to-image only); no character limit in the
  schema (the 4,500-token figure is advice); 2k square is 1536 by
  1536. Console rate from USD 0.04 a picture [S97].

## Ideogram 4.0 [S50]

- `ideogram/v4.0`: `prompt` 2 to 2,048 characters; `aspect_ratio` 23
  values (default 1:1, including 9:22, 22:9, 9:23, 23:9, 5:12, 12:5);
  `rendering_speed` `TURBO`, `DEFAULT` or `QUALITY`, case-sensitive.
- Omit `image_url` for text-to-image; add it to remix or edit, with
  `image_weight` 1 to 100 (how strongly to preserve the input;
  edits only). 1:1 is applied by default even with an input image:
  set the ratio yourself.
- Console rate USD 0.03 [S97]. No seed field.
- Best first try for short English headline art; still verify letter
  by letter (prompting-picture.md).

## Z-Image Turbo [S51]

- `z-image/turbo`: text-to-image only; `prompt` up to 800 characters
  (not 5,000); `resolution` 1k (default) or 2k, both PNG; ten ratios;
  `seed` 0 to 2,147,483,647; `prompt_extend` default false and, when
  on, bills the enhanced price tier.
- Console rate USD 0.015 [S97]. For fast exploration
  and backgrounds.

## Grok Image 2.0 [S100]

`xai/grok-imagine-image-2.0`: `prompt`; `image_urls` 0 to 10 (omit for
generation, supply for editing); `quality` low or medium only (default
medium); `resolution` 1k (default) or 2k; `aspect_ratio` auto
(default), 1:1, 1:2, 2:1, 3:2, 2:3, 4:3, 3:4, 16:9, 9:16. One image
per request, no batch count; references may be resized. Console rate
from USD 0.04 [S97].

## Craft

1. Explore on Z-Image or Soul 2, then re-make the winner on the
   finishing model with its references.
2. Reference counts differ per model: Qwen edit 3, Ideogram 1,
   Marketing Studio 16, Grok 10 [S49][S50][S33][S100].
3. Seeds do not transfer across models.
4. Transparent backgrounds: no developer page read gives a field; the
   connector's GPT Image, Seedream and Nano Banana list one [S24].
5. Recraft palettes steer, they do not guarantee exact brand colours:
   check a swatch in the output and fix in the template stage.

## Failure modes

- Z-Image prompt over 800 characters: refused or cut (page limit).
- Ideogram `rendering_speed` in lower case: 422.
- Qwen thinking without extension: schema error.
- Recraft resolution sent to the wrong form: 422.
- Text artefacts on every model but Ideogram and the GPT family.

## Choosing

Re-read 2026-12-14 [S17446]: the picture catalogue lists 14 model
families and 17 entries.

- Exact lettering or a logo lockup: Ideogram or Recraft, then check
  every letter [judgment].
- A fast draft grid: Z-Image Turbo [judgment].
- An edit of a supplied photo: Qwen Image 3 edit or Grok Image 2.0
  (up to ten references).
- Not suited: any model here for a brand mark; marks come from the
  logo designer, not a generator.
