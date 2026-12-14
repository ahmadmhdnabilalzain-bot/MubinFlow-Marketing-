# Omni: generating film

Verified: 2026-12-10. Page: [S1][S8]. Model string `gemini-omni-1.2-flash`.

## What it is

A multimodal model that takes text, images and video and returns one
video with native synchronised audio, up to 15 seconds, at 24 frames a
second. Input limit 131,072 tokens; output limit 65,536 tokens [S8].
Every film carries an invisible SynthID watermark [S1].

## Request

- Call: Interactions API `interactions.create`, REST `POST /v1beta/
  interactions` (`interactions-api.md`).
- `model`: `gemini-omni-1.2-flash`.
- `input`: a string, or a list of parts: `{"type":"image"|"video",
  "data"|"uri", "mime_type"}` and `{"type":"text","text":...}` [S1].
- `response_format`: `{"type":"video", "aspect_ratio", "resolution",
  "duration", "delivery"}`; `type` is optional [S1].
- `generation_config.video_config.task`: optional fallback [S1].
- `previous_interaction_id`: continue, edit or extend a stored film [S1].
- `store`, `stream`, `background`: see below [S1].

## Parameters, ranges and defaults

- `aspect_ratio`: `16:9` (default) or `9:16`. Nothing else [S1].
- `resolution`: `360p`, `720p` (default), `1080p` upscaled, `4k`
  upscaled [S1]; never `4k` unless the client's brief asks for it in
  writing. The documentation does not give the pixel size of each
  tier or of 9:16; measure the first file with `ffprobe` and record it
  (`omni-faults.md`).
- `duration`: any whole second from `3s` to `15s`, default `10s`. A set
  duration overrides a length named in the prompt. Over 15 s is
  `INVALID_ARGUMENT` [S1].
- First-and-last-frame film and per-turn extension: 3 to 10 s; two
  frames with a duration over 10 s is `INVALID_ARGUMENT` [S1].
- Extended total: up to 30 s, built in turns (`omni-edit-extend.md`).
- References: up to 6 images across all durations (up to 3 images per
  character for up to 2 characters); reference videos only for new film
  (3 to 10 s film: up to 3 videos of up to 3 s each; 11 to 15 s: 1 video
  of up to 3 s). Audio of a reference video is ignored [S1].
- `delivery`: `"uri"` returns a Google-hosted address for films over
  4 MB; it needs `store: true` unless writing to your own `gcs_uri`.
  Poll the file until `ACTIVE`, then download [S1].
- `task`: `text_to_video`, `image_to_video`, `reference_to_video`,
  `edit`, `extend`. Try plain prompting first: `task` adds strict
  constraints (limits input images, locks how inputs combine) [S1].
- Control strings such as `<FIRST_FRAME>` or `<IMAGE_REF_0>` are
  deprecated: describe each input's role in words [S1].

## Modes and what the prompt must say

- Text to film: scene, camera, light, mood, sound.
- Image to film: send the picture and state the motion. "Make it move"
  gives weak results; name camera move, subject action and
  environment [S1]. Use a high-resolution still [S1].
- First and last frame: send two images, describe the transition;
  3 to 10 s only [S1].
- Subject reference: up to six images; describe in words which is the
  character, which the product, which the place [S1][judgment].
- Reference video: likeness only; sound ignored; new films only [S1].
- Edit and extend: `omni-edit-extend.md`.

## Time and state

- Generation time varies with duration, resolution and load; the page
  gives no figure. Measure and record seconds for each call in the
  first month; plan 1 to 5 minutes until measured [S1][judgment].
- For speed: `background=false`, `store=false` (unless using `uri`
  delivery or planning later edits) and `stream=false` [S1].
- `store=false` means the film cannot be edited with
  `previous_interaction_id` later [S1]. Decide before the call whether an
  edit is likely; a client film that may need one edit is generated with
  `store=true` [judgment].
- `GET /v1beta/interactions/{id}` returns the film as inline base64 even
  if created with `uri` delivery; `uri` is only guaranteed in the first
  response or stream [S1].
- Paid-tier interactions are kept 55 days (7, 14, 28 or 55 by setting);
  free tier 1 day; delete with the delete method [S6].

## Not supported

Audio input or audio references; voice editing; system instructions,
temperature, `top_p`, stop sequences and negative-prompt fields (write
"Do not..." in the prompt); YouTube as a source; multi-video reasoning;
provisioned throughput [S1].

## Regions

Editing or extending an uploaded film is not available in the EEA,
Switzerland or the United Kingdom (model-made films can be edited
everywhere); uploads with minors are unsupported there; some
recognisable people cannot be uploaded or edited anywhere [S1].

## Output

- File: MP4 (`video/mp4`) [S1]. The page states no codec, bitrate or
  loudness; record them from the first file.
- Language: English is fully supported; other languages have not been
  evaluated and may work with varying results [S1] (`arabic-and-gulf.md`).

## Failure modes first-check list

1. 400 INVALID_ARGUMENT: duration over 15 s, two frames with duration
   over 10 s, aspect ratio not 16:9 or 9:16 (`errors-and-recovery.md`).
2. Blocked: safety filter on prompt or output; vary by region [S1].
3. Film missing from `steps`: read `model_output`, not the SDK-only
   `output_video` shortcut, when calling REST [S1].
4. Big film truncated: use `uri` delivery above 4 MB [S1].

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

Re-read 2026-12-14 [S17418]: 3 to 15 seconds, default 10; portrait
or landscape only; first and last frame needs 10 seconds or less;
up to 6 reference images; videos of 11 to 15 seconds take one
reference video, shorter ones up to three.

- A 15-second portrait reel: text to video, 15s, 9:16.
- Two characters that must look the same: reference images, up to 3
  each for 2 characters.
- A start and end frame: keep it to 10 seconds or less or the call
  fails with an invalid argument error.
- Not suited: a 30-second one-shot; build it by extending 3 to 10
  seconds a turn.
