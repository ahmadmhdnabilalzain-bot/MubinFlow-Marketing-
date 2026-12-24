# GPT Image 2.6 (OpenAI): the maker's own facts

Read on 2026-12-11 from OpenAI's pages: the image generation guide
(developers.openai.com/api/docs/guides/image-generation), the prompting
guide (/guides/image-prompting.md), the two model pages
(/models/gpt-image-2.6-sunburst and -flare) and the pricing page. A fact
the pages do not state is marked "not found". Nothing was generated.

Record only. We make pictures with Nano Banana 3, Flux 3.1 or Muse Image 2,
lay lettering by code and use no generation upscaler.
GPT Image is not one of ours.

## Models and endpoints

- Two models: `gpt-image-2.6-sunburst` (detailed work, edit accuracy)
  and `gpt-image-2.6-flare` (fast, everyday). Inputs text and image,
  output image.
- Image API only for these two: `POST /v1/images/generations` and
  `POST /v1/images/edits`. The model pages mark Responses, Chat
  Completions and Batch as "Not supported". The guide's Responses API
  examples name 2.5 models; for 2.6 use the Image API.
- The guide says an organisation may need verification in the
  developer console before using GPT Image models.
- Higgsfield's catalogue lists `gpt_image_2_6` as Sunburst, and
  `gpt_image_2_6_flare` as Flare.

## Request fields (generation and edit)

- `model`, `prompt`, `n` (more than one image per request).
- `quality`: auto, low, medium, high, xhigh, max. Default auto.
- `complexity`: low, medium, high; omitted means high. How much the
  model plans before it renders. No separate fee. Low suits a focused
  edit; high helps dense text and layout, but costs time and may
  change things you wanted kept. Compare on your own task.
- `size`: auto, or WIDTHxHEIGHT. Both edges multiples of 16, ratio
  between 1:3 and 3:1, no edge over 3840, total pixels 655,360 to
  8,294,400. Recommended: 1024x1024, 1536x1024, 1024x1536.
- `background`: auto, opaque, transparent. Transparent needs
  `output_format` png or webp. Check the decoded alpha channel.
- `output_format`: png (default), jpeg, webp, svg, gif.
  `output_compression` 0 to 100 for jpeg and webp only.
- `moderation`: auto (default) or low.
- `safety_identifier`: hashed user id, 128 characters at most. The
  older `user` field is deprecated; a non-empty `safety_identifier`
  wins over it.
- `partial_images` 0 to 3 for streaming; each partial adds 100 output
  tokens. Streaming is not allowed with svg or gif.
- Omit `input_fidelity` on edits. The guide says to omit it for the
  newer models. GPT-Image-2.6 does not support `reasoning.summary`.

## Edit and reference rules

- Edits take one or more images. The first is the one to change; the
  rest act as references. The guide's reference example uses four
  inputs. A hard maximum count: not found in the guide pages read
  (Higgsfield's catalogue says 16).
- Mask: prompt-guided only. The model treats the mask as guidance and
  may not follow its exact shape. With several images the mask applies
  to the first. Image and mask must share format and size, under 50 MB.
- Markup edit (2.5 and 2.6, Image API edits only): a separate
  transparent PNG with circles or sketches, `markup` field. It must
  match the first image's width and height after orientation, contain
  transparent pixels, stay under 50 MB, and each of image and markup
  at most 16,777,216 pixels. Do not combine with `mask`.
- For anything that must stay pixel-identical, the prompting guide says
  to composite the approved edit back onto the original.
- Assign roles to references by number (subject, style, clothing,
  background) and state what must not change.

## SVG and GIF

- SVG: `output_format` svg, `n` 1, no streaming, no partials, no
  compression. Edits need raster input. A raster reference image is
  made first (quality controls it), then the SVG. Static vector only:
  no scripts, no external resources, no embedded raster. Billed as the
  image model plus the authoring model's tokens.
- GIF: `output_format` gif; `frame_count` 2 to 16 (default 9),
  `frame_duration_ms` 20 to 2000 in tens (default 200), `size` auto or
  multiples of 16. No streaming, partials or compression. Higgsfield's
  catalogue allows up to 64 frames; the maker's page says 16.

## Text and Arabic

- The guide: put required wording in quotes, say where and how often
  it appears, describe the type treatment, spell odd words letter by
  letter, ask for no extra text, then check spelling and legibility.
  If small lettering is unclear, raise `quality` before `complexity`.
- Stated limits: text placement and clarity can still fail; recurring
  characters or brand marks can drift across generations; structured,
  layout-heavy compositions can be hard to place exactly; complex
  prompts can take up to two minutes.
- Arabic, right-to-left layout and Gulf scripts: not found. Neither the
  guides nor the model pages name Arabic. Treat Arabic accuracy as
  unproven; test on our own pieces and always proof by eye.

## Prices (standard, read 2026-12-11)

- Image input USD 8.00 per million tokens; cached USD 2.00.
- Image output USD 30.00 per million tokens.
- Text input USD 5.00 per million; cached USD 1.25.
- Batch rates on the pricing page: image USD 4.00 in, 15.00 out; text
  USD 2.50 in. The model pages say Batch is not supported, so the two
  pages disagree; do not plan on batch pricing.
- Cached input applies only to the Responses image tool, not to
  `/v1/images/edits`.
- Markup edits cost the same token rates as other edits.
- Output tokens per size and quality come from OpenAI's calculator,
  which needs a script. One data point seen: 824 tokens, about USD
  0.0247, at one setting; the setting was not captured. Do not rely
  on it. Prices in `prices-openai.ts` match the rates above.

## What our adapter covers (see `openai-image.ts`)

It already names the four 2.5 and 2.6 models and checks sizes. From a
grep for the fields above, it shows no sign of `complexity`, `markup`,
svg or gif output, `moderation` or `safety_identifier`. UT4 confirms in
code; treat this list as a lead, not a finding.
