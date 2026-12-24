# Maker facts: MiniMax H3 (and its tiers)

Read 2026-12-11 from MiniMax's own pages: the video guide, the "Create
Video Generation Task" reference, the release notes and the pricing
overview (all on `platform.minimax.io`), plus the model card on Hugging
Face. Nothing generated. H3 launched 31 July 2026.

Record only. Our films are made with Muse Video 2 or Happy Wan (not Prime),
at 720p or 1080p, never 4K.
MiniMax is not one of ours.

## What it is

- An open multimodal video model (weights on Hugging Face). It reads
  text, image, video and audio together; 4 to 15 s; 24 fps; native
  32 kHz stereo sound; up to 2K. Modes: text to video, image to video
  (first, last, or both frames), reference to video.
- Route: `POST https://api.minimax.io/v2/video_generation`, async;
  query endpoint; optional callback (the server first sends a
  `challenge` that must be echoed within 3 s). `response_format`
  `task` (default) or `flat`.
- A pay-as-you-go plan is required for H3. A separate H3-Context-IR
  call returns an enhanced prompt without making a video; a
  Regeneration call turns a 768P H3 video into 2K.

## Tiers (the `model` field)

| model | resolutions | seconds |
|---|---|---|
| MiniMax-H3 | 480P, 768P, 2K | 4 to 15 |
| MiniMax-H3-Highspeed | 480P, 768P | 4 to 15 |
| MiniMax-H3-Lite | 480P, 768P | 4 to 15 |
| MiniMax-H3-Max | 480P, 768P | 5 to 15 |
| MiniMax-H3-Max-Turbo | 480P, 768P | 5 to 15 |
| MiniMax-H3-MG | 768P, 2K | 4 to 15 |
| MiniMax-H3-NC | 480P, 768P | 4 to 15 |

Max, Max-Turbo, MG and NC are hosted by other providers (fal, MachGen,
Nunchux); 480P of plain H3 is served by RunningHub. All are called
through MiniMax with one key.

## Request fields

- `content[]`: one non-empty `text` item is required, plus optional
  `image_url`, `video_url`, `audio_url` items each with a `role`:
  `first_frame`, `last_frame`, `reference_image`, `reference_video`,
  `reference_audio`.
- Image-to-video and reference-to-video cannot be mixed in one request.
- Images: jpg, jpeg, png, webp, heic, heif; 30 MB; 256 to 5,760 px;
  ratio 0.4 to 2.5; 1 first, 1 last, up to 9 reference.
- Videos (reference only): mp4 or mov; 50 MB; up to 3; 2 to 15 s each,
  15 s in all; 256 to 5,760 px; 23.976 to 60 fps.
- Audio (reference only): wav or mp3; 15 MB; up to 3; 2 to 15 s each,
  15 s in all. Whole body at most 64 MB: use public URLs for big files.
- `resolution` and `duration` (integer) are both required.
- `ratio`: adaptive, 21:9, 16:9, 4:3, 1:1, 3:4, 9:16. Text to video
  must name a real ratio (adaptive refused). Image to video is always
  adaptive from the picture; any other value is ignored. Reference mode
  may be adaptive, except Lite and NC, which need a real ratio.
- `generate_audio` true by default.
- `extra.prompt_expansion_mode`: Max and Max-Turbo only; default
  `balanced`; other fields in `extra` are refused.

## Errors the page lists

401 authorised error, 400 bad request, 402 insufficient balance, 422
unprocessable (for example "video description contains sensitive
content (1026)"), 429 rate limit (1002), 529 overloaded, 500 server.

## Prices (pricing overview, USD a second, output / input video)

| model | 480P | 768P | 2K |
|---|---|---|---|
| H3 (480P via RunningHub 0.038) | 0.038 | 0.08 | 0.13 |
| H3-Highspeed | 0.04 | 0.06 | - |
| H3-Lite | 0.025 | 0.04 | - |
| H3-Max (fal), text and image | 0.05 | 0.08 | - |
| H3-Max-Turbo, text and image | 0.025 | 0.04 | - |
| H3-MG, text and image | - | 0.04 | 0.10 |
| H3-NC | 0.022 | 0.03 | - |

- Input video is billed per second at the output resolution's rate
  (Max shows 0.143 and 0.0553; Max-Turbo reference 0.08 and 0.05).
- Input images: the first 5 are free per task (Max tiers: first 2, NC
  first 5), then 0.02 to 0.04 each (Max 0.074). Audio input free (a
  reseller's reading of this page; the page's audio line was not read).
- Regeneration 768P to 2K: 0.05 a second. Context-IR: a per-call fee
  (0.90 and 3.60 appear on the page against a token line; the unit was
  not clear on read, so not recorded).
- Higgsfield lists "H3 Highspeed 0.040 a second at 768P": MiniMax lists
  0.06. Higgsfield also names 480p or 768p for Max with 12 references;
  MiniMax's request page names 9 images, 3 videos, 3 audio for all.

## Not found

- A fault list, Arabic text or speech notes, rules on faces or minors
  beyond the generic sensitive-content refusal, content-safety detail.
  The model card claims strong prosody, stability and voice
  similarity; no figures were read.
