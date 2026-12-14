# Video makers: Kling 4.0 and MiniMax H3

Verified: 2026-12-11. Sources: `docs/benchmarks/makers/video-kling.md`
(Kling API docs, Omni video 4.0 and pricing pages) and
`video-minimax.md` (`platform.minimax.io` video guide, create
reference, release notes, pricing; Hugging Face card). Nothing
generated. Back to [overview](makers-video.md).

## Kling 4.0 and Kling 4.0 Flash

- One create route, `POST https://api-singapore.klingai.com/omni-video/
  kling-4.0`, bearer key, async. Both make audio. Kling 4.0 is listed
  to 30 s, native 4K, 10-bit HDR.
- Body is a `contents[]` list: prompt, first, middle and last frame,
  reference images, reference videos, one base video to edit,
  elements, voices. Each item has an `id` used as `@id` in the prompt.
- Limits: up to 10 images (30 MB), 5 reference videos (3 to 30 s in
  all), 1 base video, 7 elements (3 from video), 3 voices; all inputs
  together at most 15.
- Prompt: English-only to 26,000 characters, non-English-only to
  11,000, mixed by a weighted sum. Arabic is allowed, with less room.
- Settings: `resolution` 720p, 1080p (default), 4k; `dynamic_range`
  sdr or hdr (hdr at 1080p and 4k only); ratios 21:9 to 3:4 and
  adaptive; `duration` 3 to 30 whole seconds; `audio` native or
  original (original keeps a source clip's sound and allows no voice
  reference).
- Rules that cause wrong output: "4K" or "HDR" in the prompt changes
  nothing; a set duration or ratio beats the prompt; with adaptive,
  a ratio named in the prompt wins. No duration set: 10 s, or the base
  video's length.
- Units a second: 1.0, 1.5, 3.5 at 720p, 1080p, 4K without input
  video; 0.6, 0.9, 2.1 with it; HDR adds 0.3 (1080p) or 0.5 (4K);
  Flash 0.6 (0.4 with input video) at 720p. A Unit's money value: not
  found. A reseller and Higgsfield both show 0.126 USD a second at
  720p (inference, not Kling's statement).
- Name each input's job: "keep the face from @image_1", "follow the
  pacing of @video_1, not its background".

Use it for: long clips with many references, voices and elements,
native 4K or HDR deliveries. Avoid it for: Arabic-heavy prompts (11,000
limit), words-only control of resolution, and any claim on content
rules, concurrency or error codes (pages not read).

## Length ceilings and Veo

Read 2026-12-11 from `docs/benchmarks/makers/video-kling.md`,
`google-current-gaps.md` and Higgsfield's Kling pages.

- Kling 4.0 and Seedance stop at 30 s a clip; Kling Omni (3.0) stops
  at 15 s; Kling 4.0 Flash at 20 s. Longer needs a stitch or Happy Wan.
- Veo 3.1 Preview left the Gemini API on 22 October 2026; the GA
  models sit on Google's cloud with fixed quota, so plan no Veo call.
- Mixed Arabic and English prompt: add English characters / 26,000 to
  Arabic characters / 11,000; the sum must stay at or under 1. An
  example of 1.049 is 0.049 over: cut at least 539 Arabic or 1,273
  English characters, or split by shot. Do not read a sum over 1 kindly.
- A Unit's money value is not found; show Kling 4.0 as Units a second
  (1.5 at 1080p) with the 0.126 to 0.189 USD reseller figure marked
  "inference".

## MiniMax H3

Open-weight video model, launched 31 July 2026. Reads text, image,
video and audio; 4 to 15 s; 24 fps; 32 kHz stereo sound; up to 2K.
`POST https://api.minimax.io/v2/video_generation`, async; a
pay-as-you-go plan is required.

| model | resolutions | seconds |
|---|---|---|
| MiniMax-H3 | 480P, 768P, 2K | 4 to 15 |
| H3-Highspeed | 480P, 768P | 4 to 15 |
| H3-Lite | 480P, 768P | 4 to 15 |
| H3-Max, Max-Turbo | 480P, 768P | 5 to 15 |
| H3-MG | 768P, 2K | 4 to 15 |
| H3-NC | 480P, 768P | 4 to 15 |

Max, Max-Turbo, MG and NC are hosted by other providers and called
through MiniMax with one key.

- `content[]` needs one text item; optional image, video and audio
  items with a role. Image to video and reference to video cannot be
  mixed. Up to 9 reference images, 3 reference videos and 3 audio
  clips (15 s in all each). Body at most 64 MB: use public URLs.
- `resolution` and integer `duration` are both required. Text to
  video must name a real ratio (adaptive is refused); image to video
  follows the picture; Lite and NC need a real ratio in reference mode.
- Errors: 402 insufficient balance, 422 sensitive content (1026), 429
  rate limit (1002), 529 overloaded.
- Prices, USD a second (480P, 768P, 2K): H3 0.038, 0.08, 0.13;
  Highspeed 0.04, 0.06; Lite 0.025, 0.04; Max 0.05, 0.08; Max-Turbo
  0.025, 0.04; MG 0.04 at 768P, 0.10 at 2K; NC 0.022, 0.03. Input
  video bills at the output resolution rate; input images beyond the
  first 5 cost 0.02 to 0.04 each. Regenerating 768P to 2K: 0.05.
- Higgsfield lists Highspeed at 0.040 at 768P; MiniMax lists 0.06.

Use it for: 2K from the full H3 (NC, Lite and Max-Turbo are not
used on client work, 4db). Avoid it for: Arabic claims, faces and
minors rules (only the generic sensitive-content refusal is stated),
and Max-tier reference counts from Higgsfield's wording (the maker
names 9, 3 and 3).

## What to refuse

- "4K" or "HDR" asked in words to Kling.
- Mixing image-to-video and reference-to-video in one MiniMax call.
- A MiniMax Highspeed price of 0.040.
- Any fault, Arabic or content-rule claim: not found for both makers.

## Choosing

- Kling 4.0: a long clip (to 30 s), native 4K or HDR, or many inputs
  (5 reference videos, 3 voices, 10 images). Does not fit an Arabic-heavy
  prompt that needs more than 11,000 characters.
- Kling 4.0 Flash: a cheap clip at 720p; not a delivery tier on client
  work under the no-Flash rule (`LEDGER.md` 4db).
- MiniMax H3: an open-weight or self-hosted need, or the cheapest tiers
  in seven; check the licence and the hosting cost first.
Near alternative: Higgsfield's route for the same models; one bill and
queue, but a maker field (voices, HDR) may be missing there.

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
