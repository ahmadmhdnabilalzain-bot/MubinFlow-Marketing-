# Maker facts: FLUX video (Black Forest Labs)

Read 2026-12-11 from `docs.bfl.ml` (overview, video page, pricing) and
`bfl.ai`. Nothing generated. FLUX 3 Video is labelled a preview model.
FLUX 3.1 Video is a newer line with references (its page was not read in
full; prices below come from the pricing page).

Record only. Our films are made with Muse Video 2 or Happy Wan (not Prime),
at 720p or 1080p, never 4K.
FLUX video is not one of ours.

## FLUX 3 Video: `POST https://api.bfl.ai/v1/flux-3-video`

- Header `x-key`. Async: the reply carries `id` and a `polling_url`;
  poll that exact URL until Ready. A 10 s clip takes about 12 s on the
  Max tier, per BFL (its own measure; ours not tested).
- `mode`: `t2v` (text), `i2v` (1 to 10 images as `keyframes`; one image
  is the start frame; pairs `[seconds, image]` pin a moment), `v2v`
  (continue a clip sent as `start_video`), `draft_enhance` (render a
  chosen draft). Edit is a separate tool: `/v1/flux-tools/video-edit-v1`
  with `video` and `prompt`, clips up to 20 s.
- Lengths: t2v and i2v 5 to 20 s, or `auto`; v2v 5 to 15 s. BFL's
  launch post says continuation reads up to 4 s of the old clip.
- `resolution`: `hd` (default), `fhd`, `qhd`, `uhd`; set by pixel count,
  not ratio; sizes are multiples of 32, so 16:9 fhd is 1920 x 1088 and
  uhd 3840 x 2176: crop if an exact size is needed. Ratios: 21:9, 2:1,
  16:9, 4:3, 1:1, 3:4, 9:16, 9:21; `aspect_ratio` default `auto`.
- `generate_audio` default true: speech, effects and ambience made with
  the picture; multilingual speech with lip-sync; readable text in the
  scene (maker claims). 24 fps.
- Multi-scene: one request can hold hard cuts ("SHOT ONE ... HARD CUT
  ... SHOT TWO") with one sound bed; BFL shows this as supported.
- Draft: `draft: true` renders at `hd` only, about a third of the price,
  and returns a `draft_cache`; `draft_enhance` reproduces that same shot
  and seed at full quality. A fresh full render of the same prompt is a
  new take. BFL's times: full about 1.8 times a draft; draft then
  enhance about 2.4 times.

## Prices (docs.bfl.ml pricing, USD a second of output)

| FLUX 3 Video | hd | fhd | qhd | uhd | draft |
|---|---|---|---|---|---|
| text, image | 0.15 | 0.24 | 0.28 | 0.41 | 0.06 |
| continuation | 0.21 | 0.27 | 0.31 | 0.45 | 0.12 |

| FLUX 3.1 Video | hd | fhd | qhd | uhd |
|---|---|---|---|---|
| fast, text and image | 0.10 | 0.20 | 0.26 | 0.39 |
| quality, text and image | 0.12 | 0.22 | 0.28 | 0.41 |
| fast, references and edit | 0.11 | 0.21 | 0.28 | 0.42 |
| quality, references and edit | 0.13 | 0.23 | 0.30 | 0.44 |

- With `duration: auto`, the credit hold reserves 20 s and settles to
  the true length. Video Edit: priced per output second (figure not
  read). Upscale and frame-rate tools are in KT4.

## Not found

- A fault list; Arabic text or speech notes (the page says "multilingual"
  with no language list read); safety rules; per-key rate limits.
- Higgsfield lists FLUX 3 Video as 720p to 4k at 5 to 20 s: BFL names
  hd, fhd, qhd, uhd, not 720p. Higgsfield's "one source video, first 15 s"
  edit note differs from BFL's "up to 20 s" edit input.
