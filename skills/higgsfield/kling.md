# Kling

Verified: 2026-12-10

Read this to use a Kling film model through Higgsfield. Developer
pages list seven Kling families (2.5 Turbo, 2.6, 2.6 Motion Control,
3.0, 3.0 Motion Control, O3, Omni) [S12]. The connector lists newer
ids (Kling 4.0, 4.0 Flash) that the developer index does not [S23]:
check whether an API endpoint exists before promising one.

## API workflows and limits [table][unverified]

- Kling 3.0 (`kling-video/v3.0/{std,pro,4k}/{text,image}-to-video`):
  3 to 15 s; ratios 16:9, 9:16, 1:1; `sound` flag; first and last
  frame on image-to-video. Turbo variants add `resolution` 720p or
  1080p and carry no sound field.
- Kling 2.6 Pro: 5 or 10 s; sound flag; text or image start.
- Kling 2.5 Turbo: 5 or 10 s; no sound, no ratio field; first frame.
- Kling O3 and Omni: first-last-frame, image-reference, video-
  reference and video-edit workflows; up to about four reference
  pictures and one video; edits need the source `video_urls`.
- Motion Control 2.6 and 3.0 (Standard and Pro): a start picture plus
  a source video; output follows the motion.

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
- Sound flag is a string "on"/"off" on some pages and a boolean on
  others [table]: follow the page.
