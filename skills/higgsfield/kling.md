# Kling

Verified: 2026-12-10

Read this to use a Kling film model through Higgsfield. Developer
pages list seven Kling families (2.5 Turbo, 2.6, 2.6 Motion Control,
3.0, 3.0 Motion Control, O3, Omni) [S12]. The connector lists newer
ids (Kling 4.0, 4.0 Flash) that the developer index does not [S23]:
check whether an API endpoint exists before promising one.

## API workflows, read today

Kling 3.0 Pro text-to-video, `kling-video/v3.0/pro/text-to-video`
[S36]:
- `prompt` (always send a non-empty one, even with `multi_prompt`;
  kept within 2,500 characters, longer is truncated).
- `duration` 3 to 15 s, default 5; `aspect_ratio` 16:9 (default),
  9:16, 1:1; `sound` `"on"` (default) or `"off"` (a string, not a
  boolean); `cfg_scale` 0 to 1 in steps of 0.01, default 0.5.
- `multi_shots` true with 1 to 6 `multi_prompt` items, each `prompt`
  up to 512 characters and `duration` 1 to 15 s. The shot durations
  are summed for generation and billing; the top-level `duration` does
  not override that sum.
- `elements`: Kling element ids as decimal strings; each must belong
  to the calling account or it is rejected.
Kling 3.0 4K image-to-video, `kling-video/v3.0/4k/image-to-video`
[S37]: the same fields plus `image_url` (required first frame) and
`last_image_url`; no `aspect_ratio` field (the picture sets it).
The `std` and `pro` image workflows share this shape [S37].
Kling 3.0 Turbo text-to-video, `kling-video/v3.0-turbo/text-to-
video` [S38]: `prompt` up to 3,072 characters, `duration` 3 to 15,
`resolution` 720p (default) or 1080p, `aspect_ratio`; no sound,
multi-shot, elements or last-frame field.
Kling O3 first-last-frame, `kling-video/o3/first-last-frame` [S39]:
`first_frame_url` (required) and `last_frame_url`, not the 3.0 names;
`mode` `std`, `pro` (default) or `4k`; `sound` defaults to off here;
`multi_shots` with `multi_prompt` (1 to 6) is required when true;
`aspect_ratio` 16:9, 9:16, 1:1, 3 to 15 s.
Kling 3.0 Standard image-to-video (`kling-video/v3.0/std/image-to-
video`) has the same fields as the 4K and Pro image forms [S63]. Turbo
image-to-video: `prompt` (up to 2,500 characters) and `image_url`
required, `duration` 3 to 15, `resolution` 720p or 1080p; no sound,
multi-shot, elements or last frame [S64].
Kling 2.6 Pro, text and image (`kling-video/v2.6/pro/...`): `duration`
5 or 10 only; `sound` on or off (default on); `cfg_scale` 0 to 1;
`aspect_ratio` 16:9, 9:16, 1:1 (text, default 16:9; optional on
image); image form needs `image_url` [S65][S66].
Kling 2.5 Turbo (`kling-video/v2.5-turbo/{pro,standard}/...`):
`duration` 5 or 10; `cfg_scale`; `negative_prompt`; text, and `image_
url` for image; no sound or ratio field [S67][S68].
Motion control, 2.6 and 3.0, `kling-video/motion-control/{std,pro}`
and `kling-video/v3/motion-control/{std,pro}` [S69]: `image_url` and
`video_url` required, `prompt` optional; the source video is 3 to 30 s
and the output follows it (send no duration); character image up to
10 MB, each side 300 to 65,536 px, outside 0.4 to 2.5 width to height
it is adjusted; video over 100 MB is compressed;
`character_orientation` `image` or `video` (default video);
`keep_original_sound` is the string `"yes"` (default) or `"no"`.
Kling Omni, `kling-video/omni/...` [S70][S71][S72]: first-last-frame
(`first_frame_url`, `last_frame_url`, `mode` std or pro default pro,
5 or 10 s, ratios 16:9, 9:16, 1:1); image-reference (`image_urls`,
`elements`, 3 to 10 s); video-reference (exactly one video, up to
four images and four elements, 3 to 10 s, ratio) [S75]; video-edit (exactly
one source video of 3 to 10 s and at most 200 MB, up to four images
and four elements, no duration field). Prompts up to 2,500 characters.
Kling O3, `kling-video/o3/...` [S73][S74]: image-reference (`mode` std
default, pro or 4k; `sound` default off; `image_urls`; 3 to 15 s;
`multi_shots` with `multi_prompt` required when true even with
`shot_type` intelligent; a shot must last at least 1 s, zero-second
shots are rejected though the schema permits them; `first_frame_url`
and `last_frame_url` are accepted); video-edit (one source video of
3 to 15.5 s, at most 200 MB, up to four images and elements, `mode`
std, pro or 4k, default pro); video-reference (one video, 3 to 10 s) [S76].

## Connector view [S23]

- Kling 3.0: `mode` std, pro or 4k; 3 to 15 s; `sound` on or off
  ("off" lowers credits).
- Kling 3.0 Turbo: 720p or 1080p, text or one start frame.
- Kling 3.0 Omni: text plus up to seven reference pictures;
  `multi_shots` with ordered `multi_prompt` items (prompt and
  duration each).
- Kling 4.0: modes text, image, reference, video-edit; 720p, 1080p,
  4k; `dynamic_range` sdr or hdr (HDR needs 1080p or 4k); 3 to 30 s,
  default 10; up to seven Kling element ids; up to ten pictures and
  five videos. Flash: 720p, 3 to 20 s.

## Strengths and weak spots [judgment]

- Strong at physical motion, cloth, liquids and believable humans;
  first-last frame control is good for product turns and reveals.
- Weak at long continuous text, Arabic lettering, many small objects,
  and repeatable identity without references or elements.
- Multi-shot (Omni, 3.0) keeps character better inside one request
  than across separate requests.

## Craft

1. One camera instruction per shot ("slow dolly in", "static").
2. State the end state when using a last frame, in words, too.
3. Sound off for silent social loops; it cuts cost [S23].
4. Only when the client's brief asks for 4K in writing: prefer the 4K
   workflow over upscaling a 720p result; quote both before choosing.

## Units, credits and test order

Read 2026-12-11 from `docs/benchmarks/makers/video-kling.md` and
`docs/benchmarks/higgsfield/credits-at-defaults.md`.

- Kling 4.0 bills Units a second: 1.0, 1.5, 3.5 at 720p, 1080p, 4K;
  HDR adds 0.3 (1080p) or 0.5 (4K), so 4K HDR is 3.5 + 0.5 = 4.0 a
  second. A 10 s clip is 15 Units at 1080p and 35 at 4K; a 30 s clip is
  45 at 1080p and 105 at 4K (1.5 and 3.5 x 30).
  Higgsfield's button shows 37.5 credits for 10 s at 1080p SDR.
  A Unit's money value: not found; 0.126 USD a second at 720p is
  third-party inference.
- A Kling edit bills input plus output seconds at the lower rate (0.9
  at 1080p): 10 s in and 10 s out is 20 billed seconds, 18 Units,
  against 15 for a fresh 10 s clip.
- Flash (720p, 3 to 20 s) is not used, not even for tests (4db, 4eb):
  settle the move free on the storyboard and stills, then render once
  on Kling 4.0.
- HDR is `dynamic_range` hdr at 1080p or 4K only: +0.3 or +0.5 Units a
  second on top of the rate.
- When a written brief asks for 4K, record it as the client's written
  ask (4dc), quote 1080p and 4K, and render once at the size asked
  (no paid 1080p proof first, 4eb).

## Failure modes

- 422 because a field of another Kling family was sent: every family
  has its own list. Never reuse a body across families.
- Ratio missing on 2.5 Turbo: output ratio follows the start image.
- `sound` is the string "on" or "off" on every Kling 3.0 and O3 page
  read [S36][S37][S39]; other families may differ: follow the page.
- Sound defaults on for Kling 3.0 and off for O3 first-last-frame
  [S36][S39]: set it explicitly.
- Prompt overflow is truncated silently (2,500 or 3,072 characters)
  [S36][S38]: keep prompts short.
- A reused `elements` id from another account is rejected [S36].

## Choosing

Re-read 2026-12-14 [S17440][S17441]: Kling 3.0 takes 3 to 15
seconds; custom shots set `multi_shots` with 1 to 6 prompts of 512
characters, summed for generation and billing; prompts over 2,500
characters are cut; elements must belong to your account.

- A 15-second one-shot: 3.0 with a plain prompt.
- A four-shot story in one call: `multi_shots`; the shot durations
  set the length and the bill, not the top-level `duration`.
- Editing a client's clip: O3 video edit, one source of 3 to 15.5
  seconds and 200 MB or less; do not send a `duration`.
- Not suited: a prompt over 2,500 characters; the tail is lost.
