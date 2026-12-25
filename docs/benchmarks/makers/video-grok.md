# Maker facts: Grok video (xAI)

Read 2026-12-11 from xAI's developer docs (`docs.grok.com`, formerly
`docs.x.ai`): the image and video overview, the video overview, the
generation page and the models and prices page (cached copies dated
2026-12-09 and 2026-12-10). Nothing generated.

Record only. Our films are made with Muse Video 2 or Happy Wan (not Prime),
at 720p or 1080p, never 4K.
Grok is not one of ours.

## Models

| Model | Does | Price a second |
|---|---|---|
| `grok-imagine-video-1.5` | text, image, reference, pinned frames | 0.08 |
| `grok-imagine-video-1.5-lite` | text, image only | 0.02 |
| `grok-imagine-video` | text, image, edit, extend; 720p max | 0.050 |

xAI recommends Lite for simple clips and 1.5 for references, voices,
pinned frames or native 1080p. Price is by seconds and resolution; the
per-resolution table is on a page not read ("From 0.08" suggests more).

## Call shape

- `POST https://api.x.ai/v1/videos/generations`, then
  `GET /v1/videos/{request_id}`; status pending, done, failed, expired.
  Result has `video.url` and `respect_moderation`. URLs are temporary:
  download promptly. Typical wait "up to several minutes".
- Fields seen: `model`, `prompt`, `duration`, `resolution`, `image`
  (`{url}`), `aspect_ratio`, `generate_audio` (false for silent),
  `reference_audios`, `last_frame`, `keyframes`.

## Limits

- Duration 1 to 15 s on all three. Resolutions 480p, 720p, 1080p (1.5 and
  Lite), 480p and 720p (`grok-imagine-video`).
- 1.5 renders 1080p natively for text and image input; Lite reaches 1080p
  by upscaling 720p. Reference mode on 1.5 stops at 720p.
- Ratios: 1:1, 16:9, 9:16, 4:3, 3:4, 3:2, 2:3, 21:9, 5:2. Image to video
  ignores `aspect_ratio` and follows the picture.
- Reference images: up to 14 on 1.5 (15 s, 720p), up to 7 on the older
  model (10 s). Voice references: up to 3 preset voices on 1.5 through
  `reference_audios`; voices from your own audio only for trusted
  partners on request. One speaker per voice; lip-synced speech.
- First and last frame, and up to 4 `keyframes` at chosen times, on 1.5
  only. Same image as `image` and `last_frame` makes a loop.
- Edit: `grok-imagine-video` only, source up to 8.7 s, output follows
  the source size capped at 720p. Extend: that model only, adds 2 to 10 s
  from the last frame, combined into one clip.
- Input images: https URL (public, downloads in 5 s) or base64; 25 MiB;
  JPEG, PNG, WebP; at least 8 px each side.

## Behaviours the maker states

- On 1.5 and Lite, text to video is "text to image, then image to
  video": a first frame is drawn from the prompt, then animated. The
  frame is not returned. So the prompt must describe the first frame
  as a still, then the motion.
- Edit prompts should say what must stay the same.
- Audio is on by default with lip-sync on 1.5 and Lite.

## Not found

- A fault list, Arabic text or speech notes, moderation rules in detail,
  rate limits per tier (a "Models" page holds them; not read).
- Higgsfield says 1.5 takes "one audio (needs an image)"; xAI documents
  up to 3 preset voices as `reference_audios`, no own-audio upload.
  Higgsfield's schema shows no ratio field for 1.5; xAI lists nine
  ratios (text input) and says image input follows the picture.
