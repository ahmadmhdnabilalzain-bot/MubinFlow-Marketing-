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
Other Kling families (2.5 Turbo, 2.6, motion control, Omni, O3
reference and edit) were not re-read: figures below are [table]
[unverified]: 2.6 Pro 5 or 10 s with sound; 2.5 Turbo 5 or 10 s, no
sound, no ratio; motion control takes a start picture plus a source
video; Omni and O3 reference and edit take about four pictures and
one video, and edits need the source `video_urls`.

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
4. For 4K delivery prefer the 4K workflow over upscaling a 720p
   result; compare cost with an upscale before choosing (quote both).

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
