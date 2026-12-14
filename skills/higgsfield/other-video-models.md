# Other film models

Verified: 2026-12-10

Read this for LTX-2.5, MiniMax H3, Hailuo 2.3, PixVerse V6 and Grok
Imagine Video 1.5. [S23] is the connector; console rates are from the console
catalogue [S97].

## LTX-2.5 (Lightricks), text-to-video Fast read today [S42]

- `lightricks/ltx-2.5/text-to-video/fast`: `prompt` 2 to 5,000
  characters; `duration` 6, 8 or 10 (required, default 6 applied by
  the server); `resolution` 720p (default), 1080p, 2k, 4k;
  `aspect_ratio` 16:9 or 9:16; `fps` 24, 25 (default), 48 or 50;
  `generate_audio` default true; `camera_movement` dolly_in,
  dolly_out, dolly_left, dolly_right, jib_up, jib_down, static,
  focus_shift. `additionalProperties` false.
- Pro text-to-video [S90]: 720p or 1080p only; `fps` 24, 25 or 50
  (no 48); other fields as Fast. Use Fast for 2k, 4k or 48 fps.
- Image-to-video, Fast and Pro [S91][S92]: `image_url` (required first
  frame) and optional `end_image_url`; `aspect_ratio` explicitly sets
  the output size; Fast has the same four tiers as text, Pro 720p and
  1080p.
- Check text and hands; not a draft tier on client work (4db).

## MiniMax H3

- Reference-to-video read today [S43]: `minimax/h3/reference-to-
  video`; `prompt` required (the provider uses only the first 7,000
  characters); `duration` 5 to 15, default 5; `resolution` is the
  case-sensitive `"2K"` only; `aspect_ratio` auto (default),
  adaptive, 21:9, 16:9, 4:3, 1:1, 3:4, 9:16; `image_urls` 1 to 9 or
  `video_urls` 1 to 3 (at least one of the two); `audio_urls` up to
  3, only alongside an image or video; `aigc_watermark` boolean,
  default false. Reference media may be cropped, resized, trimmed;
  video and audio are each fitted to a 15-second total.
- Text-to-video [S93]: same 2K and 5 to 15 s; for text only,
  `aspect_ratio` auto or adaptive resolves to 16:9; no sound field.
- Image-to-video [S94]: `image_url`, optional `end_image_url`; the
  output ratio follows the keyframe even if `aspect_ratio` is sent.
  Connector: 4 to 15 s, `batch_size` 1 to 4, and a
  faster H3 Max at 480p and 768p [S23].

## Hailuo 2.3 (MiniMax), Standard text-to-video read today [S44]

- `minimax/hailuo-2.3/standard/text-to-video`: `prompt` required;
  `duration` 6 or 10 (default 6); `prompt_optimizer` boolean, default
  true. Output is a fixed 768P: resolution is not a field. No ratio,
  seed or sound field. Image-to-video [S95]: `image_url`, 6 or 10 s,
  `prompt_optimizer`, fixed 768P.
- Connector variants minimax, minimax-fast, 2.3, 2.3-fast with 512,
  768, 1080 tiers (512 incompatible with a last frame, absent on 2.3)
  [S23]. Known for facial emotion and physics [S23].
- Turn `prompt_optimizer` off when the prompt is already exact: an
  optimiser can rewrite product claims [judgment].

## PixVerse V6, text-to-video read today [S45]

- `pixverse/v6/text-to-video`: `prompt` 1 to 5,000 characters;
  `duration` a number 1 to 15 (fractions are allowed by the schema);
  `resolution` 360p, 540p, 720p (default), 1080p; `aspect_ratio` 16:9
  (default), 4:3, 1:1, 3:4, 9:16; `generate_audio` default true;
  `seed` 0 to 2,147,483,647; `negative_prompt` 1 to 2,048 characters.
- It is one of the few film models here with a documented negative
  prompt. Image-to-video [S96]: `image_url`, optional
  `end_image_url`, 1 to 15 s, 360p to 1080p, `negative_prompt`, `seed`,
  sound flag; no `aspect_ratio` (framing comes from the picture).
  Cheapest console rate
  on the film list (from USD 0.025 a second) [S97].

## Grok Imagine Video 1.5, reference-to-video read today [S46]

- `xai/grok-imagine-video/v1.5/reference-to-video`: `prompt`
  required; `duration` 1 to 15 (default 5); `resolution` 480p
  (default), 720p, 1080p; `aspect_ratio` auto (default), 1:1, 16:9,
  9:16, 4:3, 3:4, 3:2, 2:3.
- Three modes, not combinable: text only; `image_url` as first frame;
  or references: `image_urls` up to 7 and `audio_url` (one). In
  reference mode 1080p is rejected though the shared schema lists
  it; images must be JPEG, PNG, WebP or GIF, not SVG.
- Connector: Video 1.5 and a Lite variant, 1080p upscaled from 720p
  [S23].

## How to choose among them

1. Need quantity at low price: PixVerse, Hailuo, LTX Fast.
2. Need many references: MiniMax H3 or Grok (pictures) before
   Seedance 2.5 (30).
3. Need audio from the model: LTX and PixVerse have flags [S42][S45];
   MiniMax H3 and Hailuo Standard have none [S43][S44].
4. Anything client-facing and finished: bench against Seedance 2.5
   first (choosing-a-model.md).

## Failure modes

- Fields from one family sent to another: 422.
- Length outside the list (for example 7 s on LTX): the adapter
  refuses; the platform would too.
- The console shows a "from" rate, not the price of the tier you
  asked for: quote before running.

## Choosing

Re-read 2026-12-14 [S17447]: the video catalogue lists 22 families
and 67 entries.

- A fast, cheap test of a prompt: LTX-2.5 Fast or PixVerse V6 [judgment].
- A reference-led shot of a known person or product: the model's
  reference route; read its limits first.
- A hero shot the client signs off: Seedance or Kling, per the
  other files.
- Not suited: a single test as proof; run two prompts per model.
