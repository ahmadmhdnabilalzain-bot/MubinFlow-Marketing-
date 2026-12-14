# Seedance 2.5

Verified: 2026-12-10

Read this to use any of the five Seedance 2.5 endpoints (ByteDance's
film model, served by Higgsfield). Entry for the family: [S12].

## The five workflows

All are `POST https://api.higgsfield.ai/<id>`; media inputs must be
public URLs, and `asset://` references are rejected [S14][S15].

- `bytedance/seedance-2.5/text-to-video`: `prompt` required; no media
  inputs (use another workflow for those) [S14].
- `bytedance/seedance-2.5/image-to-video`: `image_url` required,
  `prompt` optional, `end_image_url` optional last frame; framing
  follows the image [S16].
- `bytedance/seedance-2.5/reference-to-video`: at least one non-empty
  list of `image_urls` (up to 30), `video_urls` (up to 10) or
  `audio_urls` (up to 10); `prompt` optional; audio-only references
  are accepted by the schema [S15].
- `bytedance/seedance-2.5/video-edit`: `prompt` and `video_url`
  required; do not send `duration`; framing and length follow the
  source [S17].
- `bytedance/seedance-2.5/video-extend`: `prompt` and `video_url`
  required; `duration` 4 to 30, default 5 [S18].

## Parameters and ranges

- `duration`: integer 4 to 30 seconds, default 5 (not on video-edit)
  [S14][S16].
- `resolution`: `480p`, `720p` (default), `1080p` on the API.
  The connector schema and the app changelog list `4k`; the pages
  disagree, so 4K on 2.5 is unproven: never set unless the client
  asks in writing (4dc), and proved first. Dated 2026-12-11: still
  unsettled; no page read since settles it. 4K proven on 2.0:
  seedance-2-0.md [S14].
- `aspect_ratio` (text-to-video and reference-to-video): `16:9`
  (default), `4:3`, `1:1`, `3:4`, `9:16`, `21:9` [S14][S15]. The
  image, edit and extend workflows have no ratio field: the output
  follows the input [S16][S17].
- `bitrate_mode`: `standard` or `high` (default `high`) [S14].
- `output_format` (text-to-video page): `mp4` (default) or `mov`
  [S14]. The other four pages list no such field [S15][S16][S17][S18];
  send it only where the page shows it.
- `generate_audio`: boolean, default true [S14].
- No `seed` field and no `negative_prompt` field on any of the five
  [S14][S15][S16][S17][S18]. A rerun differs; keep the winner, do not
  expect to reproduce it.
- `additionalProperties` is false: an invented field is refused [S14].

## Reference limits

- Reference media: at most 30 images, 10 videos and 10 audio files,
  and at most 50 items in all [S15].
- Video duration and audio duration are normalised separately to at
  most 30 seconds in total per media type [S15].
- On edit and extend the source video counts toward the 10 videos, so
  add at most 9 more `video_urls`; the 50-item cap spans the source
  and all lists [S17][S18].
- Video and audio may be trimmed or padded to fit the 30-second
  budgets; the edit source is raised to at least 4 seconds [S17].
- Reference-to-video is the page's route for keeping a product, face
  or place the same (references-and-consistency.md).

## Cost and time

- The console shows "from USD 0.1177 a second" for the family; the
  rate for a tier and length is not on the pages. Quote with
  `/estimate` (pricing-and-estimates.md) [S9][S97].
- Length and tier drive cost; audio, bitrate and ratio effects on
  price are not documented: measure with `/estimate` before assuming.

## What it does well and badly

Judgment from the field, to be confirmed by your own bench
[judgment]:
- Strong at fluid motion, cuts inside one clip and native audio when
  a prompt describes sound in words.
- Weak at long continuous text, small print, exact logo geometry,
  hands holding small products, and repeated identical objects
  (a row of bottles drifts in count and spacing).
- Past about 15 seconds, identity and layout drift grows; build long
  pieces from 8 to 12 second shots joined by cuts, or extend.
- Audio is invented: speech in Arabic is unreliable; do not ship
  generated Arabic speech or lyrics unchecked (uae-use.md).

## Failure modes and what to check first

1. 422 on submit: a field the page does not list, or a media list
   with zero items (minimum is 1). Remove empty arrays.
2. `nsfw`: usually a reference image; replace it.
3. Product warps: the reference is a low-resolution or cluttered
   photo. Supply a clean, evenly lit, front-on picture.
4. Last frame ignored or odd: the last frame is a field of image-to-video
   on the API (`end_image_url`, schema note 2026-12-10 [S16]) and of
   `omni_reference` on the host (`end_image`); text-to-video, video-edit
   and video-extend have none. Far-apart frames in 4 seconds force a jump cut,
   so give 8 seconds or more [judgment].
5. Edit changes too much: restate what must stay as well as what
   changes (prompting-video.md).

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

Re-read 2026-12-14 [S17436][S17437][S17438]: duration 4 to 30, 480p
to 1080p, six aspect ratios, bitrate `standard` or `high`, mp4 or
mov; the endpoints take public media URLs, and `asset://` is refused.

- A 6-second hero loop from a product photo: image to video; the
  output framing follows the image.
- A 25-second story with a character and a voice: reference to
  video, within 30 images, 10 videos, 10 audio files, 50 items in
  all [S17437].
- A longer cut of a clip that already works: video extend; the source
  counts toward the 10-video limit, so add at most 9 more [S17438].
- Not suited: text to video for a pack shot that must match a real
  product; use the image route.
- Not suited: 4K delivery; 2.5 stops at 1080p on the API; Seedance 2.0
  lists 4k [S17439].
