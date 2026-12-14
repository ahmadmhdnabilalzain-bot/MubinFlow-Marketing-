# Video makers: Alibaba (Wan, Happy Wan) and Black Forest Labs (FLUX)

Verified: 2026-12-11. Sources: `docs/benchmarks/makers/video-alibaba.md`
(Model Studio Wan 3.0 reference updated 2026-12-07, Happy Wan
reference updated 2026-12-10, prices page) and `video-flux.md`
(`docs.bfl.ml`, `bfl.ai`). Nothing generated. Back to
[overview](makers-video.md).

## Shared call shape (Alibaba)

- Asynchronous only (header `X-DashScope-Async: enable`). Poll the task;
  task id and video link last 24 hours: download at once.
- Model, endpoint and key must sit in one region; cross-region calls
  fail. Happy Wan works on the workspace domain only.

## Wan 3.0 and Wan 3.0 Prime

Preview status on the page.

- Prompt up to 20,000 characters; extra is cut silently.
- Media: first frame, last frame, up to 10 reference images, 5
  reference videos (15 s in all), 5 reference audios (15 s in all), a
  file or a link.
- First or last frame cannot be mixed with any reference, file or link,
  and takes no audio. For audio-driven clips use reference image plus
  reference audio.
- `resolution` 1080P (default), 720P, 480P; `ratio` adaptive, 21:9 to
  9:16; `duration` 2 to 30 s or -1; 30 fps; `prompt_extend` on by
  default and must stay on for file or link input. Same seed is "not
  perfectly identical".
- Prime may run on the standard model under load and bills at the
  standard price; `served_model` says which ran.
- Prices, USD a second, International: standard 0.05, 0.10, 0.20 at
  480P, 720P, 1080P; Prime 0.068, 0.14, 0.28. Input video seconds are
  billed too. Failed tasks are not billed.

## Happy Wan (`happywan`, `happywan-prime`, `happywan-prime-us`)

- One model for text, frames, reference, edit and extend; up to 45 s at
  24 fps; up to 50 reference images, 10 videos, 10 audio clips (45 s in
  all for each of the last two). Prompt up to 25,000 characters.
- `reference_task_type` auto, reference, edit or extend. Edit needs
  ratio adaptive and duration -1. Extend takes video only. Text and
  image to video must stay auto.
- `duration` 2 to 45 s or -1; `output_format` mp4 or mov;
  `return_last_frame` gives a JPEG of the last frame.
- Extension: one direction returns only the new segment; both return
  the whole clip. Edit output can be about 0.2 s shorter.
- Prices, USD a second, input / output: happywan 0.05 / 0.05 at 480P,
  0.10 at 720P, 0.20 at 1080P; prime 0.0408 / 0.068, 0.084 / 0.14,
  0.168 / 0.28. No free quota. A 45 s 1080P standard clip is 9.00 and
  Prime 12.60: far above Higgsfield's "from 0.050 a second", which
  matches the 480P standard row only.

Use it for: long clips (to 45 s), many references, edit and extend in
one model. Avoid it for: 2.39:1 (no ratio offered), cheap long clips at
1080P (cost is high), Arabic claims (not found).

Higgsfield's REST body names for Happy Wan are not confirmed; the
catalogue keeps its refusal until they are.

## FLUX 3 Video (Black Forest Labs)

Labelled a preview model. `POST https://api.bfl.ai/v1/flux-3-video`,
async, poll the returned `polling_url`.

- Modes: `t2v`, `i2v` (1 to 10 keyframe images, pairs pin a moment),
  `v2v` (continue a clip, 5 to 15 s), `draft_enhance`. Edit is a
  separate tool taking clips up to 20 s.
- Lengths 5 to 20 s or `auto`. `resolution` hd (default), fhd, qhd,
  uhd by pixel count; sizes are multiples of 32 (16:9 fhd is
  1920 x 1088, uhd 3840 x 2176): crop if exact size matters. Ratios
  from 21:9 to 9:21; 24 fps; audio on by default.
- Draft: exists (hd only, `draft_enhance` re-renders the shot); this
  pack does not use it on client work (`LEDGER.md` 4db).
- One request may hold hard cuts ("SHOT ONE ... HARD CUT ... SHOT
  TWO") with one sound bed.
- Prices, USD a second: FLUX 3 text and image 0.15, 0.24, 0.28, 0.41
  (hd to uhd), draft 0.06; continuation 0.21, 0.27, 0.31, 0.45.
  FLUX 3.1 fast 0.10, 0.20, 0.26, 0.39; quality 0.12, 0.22, 0.28,
  0.41; with references or edit add about 0.01 to 0.03.
- `duration: auto` reserves 20 s of credit and settles to the true
  length.

Use it for: one render of the chosen shot; multi-shot with one sound
bed. Avoid it for: promised speech-text or Arabic
(maker says "multilingual", no list read).

Higgsfield lists FLUX 3 Video as 720p to 4k; BFL names hd, fhd, qhd,
uhd. Use BFL's names for a direct call.

## What to refuse

- 2.39:1 from Wan or Happy Wan; crop in the edit.
- A first-frame clip with audio on Wan 3.0.
- A Happy Wan price "from 0.050" for 1080P work.
- Using a FLUX draft on client work (4db).
- Safety, fault or Arabic claims for these models: not found.

## Choosing

- Wan 3.0: a long clip (2 to 30 s) with up to 10 reference images and
  audio references; watch the preview status.
- Happy Wan: up to 45 s, 50 reference images, edit and extend in one
  model; price 0.05 to 0.28 USD a second by tier and resolution.
- FLUX 3 video: sizes hd to uhd in multiples of 32; the draft mode is
  not used here.
Near alternative: a cross-region call; fails, since model, endpoint and
key must sit in one region.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Veo 3.1 preview models (veo-3.1-generate-preview and the fast and lite ones)
  were shut down on 22 October 2026 in the Gemini API; Google points to Gemini
  Omni Flash (gemini-omni-1.2-flash), 3 to 15 s with native audio [S16406].
- Kling 3.0 image to video: prompt shots as shot n, seconds, words; 1 to 6
  shots, each at least 1 s, summing to the total, 512 characters a shot; up to
  3 Elements written @name, no name inside another; first frame at least 300
  px, up to 50 MB, ratio 1:2.5 to 2.5:1; a last frame needs a first; 720p,
  1080p or 4k, 3 to 15 s, audio native or off [S16410].
- Runway lists 78 models by id, among them kling_4 (3 to 30 s, 720p or 1080p)
  and gemini_omni_flash_1.2 (360p to 4K) [S16409]; per-second credits include
  kling3.0_pro 12 (17 with audio), veo3.1 20 (40 with audio), seedance2_5 480p
  20 [S16408].
