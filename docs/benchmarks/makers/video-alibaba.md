# Maker facts: Alibaba video (Wan 3.0, Wan 3.0 Prime, Happy Wan)

Read 2026-12-11 from Alibaba Cloud Model Studio's own pages: the Wan3.0
API reference (updated 2026-12-07), the HappyWan API reference (updated
2026-12-10) and the model prices page. Nothing generated.

Record only. Our films are made with Muse Video 2 or Happy Wan (not Prime),
at 720p or 1080p, never 4K.
Wan 3.0 and the Prime tiers are not ours.

## Shared call shape

- Asynchronous only. `POST https://{WorkspaceId}.{region}.maas.aliyuncs.com
  /api/v1/services/aigc/video-generation/video-synthesis`, header
  `X-DashScope-Async: enable` (without it: "does not support synchronous
  calls"). Poll the `task_id` (15 s suggested); PENDING, RUNNING,
  SUCCEEDED or FAILED. Task id and video link both last 24 hours, so
  download at once.
- Model, endpoint and key must all be in the same region; cross-region
  calls fail. Regions: Singapore, Beijing, US Virginia, Tokyo, Frankfurt,
  Hong Kong. Happy Wan works only on the workspace domain, not the older
  `dashscope-intl` domain.
- Body: `model`, `input` (`prompt` and or `media[]`), `parameters`.

## Wan 3.0 (`wan3.0-video`) and Prime (`wan3.0-video-prime`)

Status on the page: "currently in preview".

- Prompt: Chinese or English, up to 20,000 characters; extra is cut
  silently. In reference mode, "Image 1", "Video 1", "Audio 1" point at
  media by order within each type.
- `media` types: `first_frame` (1), `last_frame` (1), `reference_image`
  (up to 10), `reference_video` (up to 5, 15 s in all), `reference_audio`
  (up to 5, 15 s in all), `file` (1; doc, pdf, slides, up to 50 pages)
  or `link` (1 public web page), not both.
- Combination rules (a wrong mix is an error): text to video sends
  prompt only. `first_frame` and `last_frame` cannot be mixed with any
  reference, file or link. References, file and link may be combined.
  First or first-last frame mode takes no audio; for audio-driven clips
  use reference_image plus reference_audio instead.
- Images: JPEG, PNG (no transparency), BMP, WEBP; 240 to 8,000 px a
  side; ratio at most 8:1; 20 MB. Videos: mp4 or mov, 1 to 15 s each,
  16 fps or more, 240 to 4,096 px, 100 MB. Audio: wav or mp3, 1 to 15 s,
  15 MB.
- `parameters`: `resolution` 1080P (default), 720P, 480P. `ratio`
  adaptive (default), 21:9, 16:9, 4:3, 1:1, 3:4, 9:16. `duration` 2 to
  30 s whole seconds (default 5), or -1 for smart length. With input
  video, input plus output must not exceed 30 s. `audio` true by
  default (price the same either way). `seed` -1 or 0 to 2,147,483,647,
  and even the same seed is "not perfectly identical". `prompt_extend`
  true by default (a model rewrites the prompt; slower; must stay true
  for file or link input). `watermark` false by default.
- Output 30 fps, mp4.
- Prime: same abilities; under load a Prime task may run on the standard
  model and is billed at the standard price. The reply's `served_model`
  field says which ran.
- Not found on the maker page: any `enable_thinking` field. Higgsfield
  lists it for Wan 3.0; treat it as a Higgsfield-side option.
- Not found: a list of known faults, Arabic text or speech notes,
  content-safety rules for this model.

## Wan 3.0 prices (Model Studio prices page, International)

Input video seconds and output seconds are both billed at one rate.

| Model | 480P | 720P | 1080P |
|---|---|---|---|
| wan3.0-video | 0.05 | 0.10 | 0.20 |
| wan3.0-video-prime | 0.068 | 0.14 | 0.28 |

USD a second. A "Global" scope is listed at about 17 percent less
(480P 0.041256 and 0.0636). Free quota: 30 s once, Singapore only, 90
days. Failed tasks are not billed. Higgsfield's "from 0.038 and 0.051"
is below every figure on the maker page: not explained (a discount or a
different tier; not found).

## Happy Wan (`happywan`, `happywan-prime`, `happywan-prime-us`)

Released 7 December 2026 per the maker's launch pages as quoted by
resellers; the Model Studio reference page is the primary source here.

- One model for text, first frame, last frame, first and last, reference,
  edit and extend. Up to 45 s at 24 fps; up to 70 reference inputs: 50
  images, 10 videos, 10 audio clips. Prime is "the fast version with the
  same capabilities". `-us` is the US-region Prime.
- Prompt up to 25,000 characters. `media` types as Wan 3.0, but
  `reference_image` up to 50, `reference_video` up to 10 clips and
  45 s in all (2 to 45 s each, 24 to 60 fps), `reference_audio` up to 10
  and 45 s in all. Images up to 30 MB, 240 to 8,000 px, also HEIC,
  HEIF, TIFF, GIF (first frame only if used as a frame).
- `parameters`: `reference_task_type` auto (default), reference, edit,
  extend. Edit needs ratio adaptive and duration -1. Extend takes video
  only and ratio adaptive. Text and image to video must be auto.
  `resolution` 1080P (default), 720P, 480P. `ratio` adaptive (default),
  21:9, 16:9, 4:3, 1:1, 3:4, 9:16. `duration` 2 to 45 whole seconds, or
  -1 (default) for the model to choose. `audio` default true.
  `return_last_frame` (a JPEG of the final frame, no watermark),
  `output_format` mp4 or mov, `watermark` default false.
- Extension: one direction returns only the new segment and `duration`
  is that segment; both directions return the whole clip. Input video
  seconds are billed too. Edit output can be about 0.2 s shorter than
  the source.
- Our UT6 unit owns the typed request; this file holds the facts only.

## Happy Wan prices (International, USD a second)

| Model | 480P in / out | 720P in / out | 1080P in / out |
|---|---|---|---|
| happywan | 0.05 / 0.05 | 0.10 / 0.10 | 0.20 / 0.20 |
| happywan-prime | 0.0408 / 0.068 | 0.084 / 0.14 | 0.168 / 0.28 |

No free quota in any region. A 45 s 1080P standard clip is 9.00 and a
Prime one 12.60 on this page: far above Higgsfield's "from 0.050 a
second (about 2.25 for 45 s)", which matches the 480P standard row only.
Resellers quote 4 to 45 s; the maker page says 2 to 45 s.

## Differences from Higgsfield's pages (`video-wan-and-happy.md`)

- Wan 3.0 audio references: 5 clips and 15 s total, not 5 clips of any
  length. Happy Wan audio clips: 2 to 45 s each is Higgsfield's wording;
  the maker caps the total at 45 s as well.
- Ratio: "auto" is `adaptive` at the maker. No 2.39:1: the anchor film's
  failed 2.39:1 request cannot be met by either field list.
- Prices: Higgsfield's low "from" figures are not the maker's.
