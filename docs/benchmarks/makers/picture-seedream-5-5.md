# Seedream 5.5 (BytePlus): the maker's own facts

Read on 2026-12-11 from BytePlus ModelArk's pages: the image generation
API reference (docs.byteplus.com/en/docs/modelark/image-generation-api),
the Seedream 4.0 to 4.5 prompt guide and the pricing page
(/modelark/model-pricing). A fact the pages do not state is marked "not
found". Nothing was generated; no account was opened.

Record only. We make pictures with Nano Banana 3, Flux 3.1 or Muse Image 2,
lay lettering by code.
Make a still at the size needed. Upscale only a finished still, for print past
the model's largest size, last, inventing no detail; never a face or a film.
Seedream is not one of ours.

## Model and call

- `POST https://ark.ap-southeast.bytepluses.com/api/v3/images/generations`
  with an API key (long-lived key from the console).
- Model ID on the pricing page: `dola-seedream-5-5-261028`. An endpoint
  ID can be used in its place for rate limits and monitoring.
- Default rate limit for accounts enabled from 30 November 2026: 50
  images per minute (IPM). Earlier accounts move to 50 IPM on 5
  December 2026.
- One image per request. Not supported on 5.5: sequential (batch)
  generation, web search and streaming. (Seedream 5.0 lite, 4.5 and 4.0
  do support sequential sets and streaming.)

## Request fields

- `model` (required), `prompt` (required for generation).
- `image`: one URL or Base64 string, or a list. Up to 10 reference
  images on 5.5 (14 on 5.0 lite, 4.5 and 4.0). Each: jpeg, png, webp,
  bmp, tiff, gif, heic or heif; ratio 1/16 to 16; sides over 14 px;
  under 30 MB; 196 to 36,000,000 pixels in all. Base64 form is
  `data:image/<format>;base64,...` with lower-case format.
- `size`: either a tier (`1K`, `1.5K`, `2K`; default 2K) with shape
  described in the prompt, or `WIDTHxHEIGHT`. Do not mix. Pixel form:
  921,600 to 8,294,400 total pixels, ratio 1/16 to 16; a 16:9 picture
  tops out at 3840x2160. Mapped tier sizes include 2K 1:1 2048x2048,
  16:9 2816x1584, 9:16 1584x2816, 3:4 1776x2368, 21:9 3136x1344, and 1K
  16:9 1424x800.
- `output_format`: png (default on 5.5) or jpeg.
- `background`: auto (default), transparent, opaque. 5.5 can make RGBA
  from text alone, or from up to 10 references; the input needs no alpha
  channel. JPEG with transparent fails.
- `optimize_prompt_options.mode`: standard (the only option on 5.5).
- `response_format`: url (valid 24 hours, so download at once) or
  b64_json.
- `watermark`: default true, an "AI-generated" mark bottom right. Set
  false for clean output.
- `safety_identifier`: stable hashed end-user id, English string, up to
  64 characters.
- `seed`, negative prompt, guidance scale: not found in the reference.

## Layer decomposition (new in 5.5)

- `layer_decomposition: true` with exactly one input image (png or
  jpeg, 512x512 to 6000x6000 pixels, under 30 MB). Returns a base image
  and up to 99 PNG layers with alpha, each with `z_index`,
  `bounding_box`, `name` and `description`.
- `layer_decomposition_options.max_images` 2 to 100 (default 30)
  counts the base; quota is held back on that number and refunded for
  unused images. `text_recognition: true` returns rich-text OCR (text,
  font match, colour, bold, italic, underline, strike, shadow,
  translucency) for regular text, not for artistic or handwritten text.
- One failed layer fails the whole request. Not combined with
  `background`. `size` takes the tiers or `auto` only.

## Text and Arabic

- Prompt languages: Chinese and English everywhere. 5.5, 5.0 pro and
  5.0 flash also take Russian, Arabic, Filipino, Thai, Turkish, Korean,
  Malay, Spanish, Portuguese, Indonesian, French, German, Vietnamese and
  Japanese. So Arabic is named for prompts.
- Arabic text drawn inside a picture, right-to-left layout and Gulf
  dialect: not found. The language note covers prompts, not rendering.
- Prompt guide advice (written for 4.0 and 4.5; no 5.5 guide was found):
  use double quotation marks around wording that must appear; keep
  prompts concise and exact; describe the subject, setting and style;
  name what to take from each reference (character, style, product
  material); with several references say which to use where. Prompt
  length: at most 300 Chinese characters or 600 English words, or fine
  detail is dropped.
- Higgsfield's catalogue purpose line for 5.5: character sheets and
  edits that must leave everything untargeted unchanged. The maker's
  pages say nothing of the kind; treat it as the host's routing note.

## Prices (read 2026-12-11, USD, per image)

- Input image: 0.008 each.
- Output by total pixels P of one image: 921,600 up to about 2.6 million
  (1.5K): 0.020; up to about 4.62 million (2K): 0.035; up to 8,294,400:
  0.079. The 2K default therefore costs 0.035 plus 0.008 per reference.
- Free tier or batch discount: not found.

## What our system lacks

No BytePlus adapter exists yet; UT1 builds it. Higgsfield's route
(`seedream_5_5`) offers 1k to 4k tiers, ratios to 21:9, ten references
and `background`, but not the layer, size or watermark fields above.
