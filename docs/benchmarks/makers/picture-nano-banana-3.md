# Nano Banana 3 (Google): the maker's own facts

Read on 2026-12-11 from Google's Gemini API pages: the model page
(ai.google.dev/gemini-api/docs/models/gemini-nano-banana-3), the image
generation guide (/docs/image-generation) and the pricing page. A fact
the pages do not state is marked "not found". Nothing was generated.

Record only. We make pictures with Nano Banana 3, Flux 3.1 or Muse Image 2,
lay lettering by code and use no generation upscaler.

## Model and call

- Model code `gemini-nano-banana-3`, stable, latest update December
  2026. Inputs text, image and video; outputs image and text.
- Token limits: input 131,072; output 65,536.
- Two routes: the Interactions API (`v1beta/interactions`) and
  `generateContent`. Several features below need `v1beta`.
- Supported: image generation, thinking, Google Search grounding, Batch
  API. Not supported: audio, code execution, context caching, file
  search, function calling, Maps grounding, Live API, structured
  outputs, URL context, Flex and Priority inference.
- Older siblings: Nano Banana 2.1 (`gemini-nano-banana-2.1`), 2
  (`gemini-3.1-flash-image`), 2 Lite (`gemini-3.1-flash-lite-image`),
  Pro (`gemini-3-pro-image`). The guide says use 3 for new projects.

## Request fields (Interactions API)

- `response_format`: `type` image, `aspect_ratio`, `image_size`
  (1K default, 2K, 4K, 8K), `background` (auto, opaque, transparent),
  `mime_type`. By default the output matches the input image's shape,
  or 1:1 when there is none.
- `generation_config.thinking_level`: minimal, medium (default), high.
  High helps dense layouts; 4K and 8K at high can take minutes, so the
  guide asks for a client timeout of 300 seconds or more.
- `generation_config.image_config.task`: `upscale` or `svg_layering`
  (generateContent spelling: `UPSCALE`, `SVG_LAYERING`).
- `tools`: Google Search grounding, with image search as well.
- `previous_interaction_id` carries a conversation for follow-up edits.
- `temperature` and `top_p` are deprecated for image sampling.
  `max_output_tokens` is not supported and may break a request.
- Aspect ratios: 1:1, 1:4, 1:8, 2:3, 3:2, 3:4, 4:1, 4:3, 4:5, 5:4,
  8:1, 9:16, 16:9, 21:9. Example sizes: 16:9 is 1344x756 at 1K,
  2720x1530 at 2K, 5440x3060 at 4K, 10880x6120 at 8K; 9:16 is
  756x1344 at 1K. No 0.5K size on this model.

## Edit and reference rules

- Up to 14 reference images in all: up to 10 object images kept at high
  fidelity and up to 4 character images for resemblance. Pro differs
  (6 objects, 5 characters, 3 style).
- Video input: image-from-video generation is supported (the catalogue
  says up to 10 reference videos, none with a mask).
- Hard mask edit (v1beta only): tag one input `base_image` and a
  matching-size binary PNG `mask` through image metadata. Edits stay
  inside the white area; black pixels are kept.
- Transparency: true RGBA PNG; transparent output needs PNG, and JPEG
  with transparent returns a 400 error. Edits keep an existing alpha.
- Layer decomposition: 3 to 6 full-canvas raster layers per request.
- Object segmentation, and dense perception maps (instance masks,
  metric depth, surface normals).
- Direct upscale: 1 to 14 images, image only, no text (text gives a
  400), no `aspect_ratio`. Each side 16 to 16,384 px, at most 8192x8192,
  ratio 1:8 to 8:1. Reaching 8K needs a 2K-tier input; go 2K first from
  smaller. Each input costs 1,120 input tokens; output is billed at the
  tier actually produced.
- Layered SVG: self-contained `image/svg+xml` with live text and groups,
  plus a flattened PNG preview.
- Every image carries a SynthID watermark.

## Text and Arabic

- Stated: legible, stylised text for infographics, menus, diagrams and
  marketing assets. The page says to generate the wording as text first,
  then ask for the image with that text.
- Languages: the limits list says best results in EN, ar-EG, de-DE,
  es-MX, fr-FR, hi-IN, id-ID, it-IT, ja-JP, ko-KR, pt-BR, ru-RU, ua-UA,
  vi-VN, zh-CN. Arabic is named, as Egyptian Arabic (ar-EG). Gulf
  dialect and right-to-left layout quality: not found. The guide shows
  changing a graphic's language in a follow-up turn.
- Also stated: the model does not always give the number of images
  asked for; use positive wording instead of negatives ("an empty
  street" not "no cars").

## Prices (standard, read 2026-12-11)

- Input USD 1.50 per million tokens (text, image, video).
- Output USD 7.50 per million for text and thinking, USD 30.00 per
  million for images.
- Per image output: 1K USD 0.0336 (1,120 tokens); 2K USD 0.0504
  (1,680); 4K USD 0.113 (3,780); 8K USD 0.3402 (11,340).
- Batch halves it: 1K 0.0168, 2K 0.0252, 4K 0.0567, 8K 0.1701.
- Search grounding: 5,000 free requests a month shared across Gemini 3
  and newer, then USD 14 per 1,000, capped at 1,500 a day.
- Free tier: not available. Paid tier does not train on your data.

## What our adapter lacks (see `google-image.ts`)

It targets `gemini-nano-banana-2.1` with minimal thinking only. Not in
it by a grep: the Nano Banana 3 model, 8K, `background`, masks, upscale,
layers, SVG and video references. UT5 confirms in code.
