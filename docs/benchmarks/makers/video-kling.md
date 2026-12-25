# Maker facts: Kling 4.0 and Kling 4.0 Flash

Read 2026-12-11 from Kling's own API documentation: the Omni Video page
(`/document-api/api/video/4-0/video-omni`) and the video pricing page.
Nothing generated.

Record only. Our films are made with Muse Video 2 or Happy Wan (not Prime),
at 720p or 1080p, never 4K.
Kling is not one of ours.

## Models and routes

- Kling 4.0 and Kling 4.0 Flash. One create route:
  `POST https://api-singapore.klingai.com/omni-video/kling-4.0` (a Flash
  route has its own page, not read). Bearer key. Async: status submitted,
  processing, succeeded, failed. Callback URL optional; an
  `external_task_id` can be set.
- Both generate audio. Kling 4.0 is listed up to 30 s, native 4K, 10-bit
  HDR, "Omni Reference up to 15 assets", "10 multiple keyframes".

## Request body

- `contents[]`, each item `type` plus `url` (or `element_id`,
  `voice_id`, `text`) and an `id` for `@id` use in the prompt. Types:
  `prompt` (required), `first_frame`, `middle_frame`, `last_frame`,
  `refer_image`, `feature_video` (a reference), `base_video` (the clip to
  edit), `element`, `voice`.
- Prompt: English-only up to 26,000 characters, non-English-only up to
  11,000; mixed must satisfy English/26,000 plus other/11,000 at most 1.
  So Arabic prompts are allowed but get less room.
- Name each input and its job in the prompt ("keep the face from
  @image_1", "follow the pacing of @video_1, not its background").
  An unexplained input is guessed at.
- Images: jpg, jpeg, png; 30 MB; at least 300 px; ratio 2:5 to 5:2; up
  to 10. Keep `first_frame` first and `last_frame` last in the list.
- Videos: mp4 or mov; 300 MB; each and the total 3 to 30 s; 700 to
  4,553 px; ratio 2:5 to 5:2; input 24 to 60 fps (output 24 fps); up to 5
  reference videos (video-character elements count in the 5); at most 1
  `base_video`.
- Elements up to 7 (at most 3 from video). Voices up to 3. Images,
  videos, elements and voices together at most 15.
- `settings`: `audio` native (default) or original (keeps a source
  clip's sound; no voice reference then). `resolution` 720p, 1080p
  (default), 4k. `dynamic_range` sdr (default) or hdr (1080p and 4k
  only). `aspect_ratio` 21:9, 16:9, 9:16, 1:1, 4:3, 3:4, adaptive
  (default). `duration` 3 to 30 whole seconds.
- `options`: `callback_url`, `external_task_id`, `watermark_info.enabled`
  (false by default; no custom watermark).

## Rules the page states that cause wrong output

- Words in the prompt do not set output: "4K" or "HDR" written in the
  prompt changes nothing; only the `settings` fields do.
- A set `duration` beats any length in the prompt; a set ratio beats any
  ratio in the prompt. With `adaptive`, a ratio named in the prompt wins,
  then base video, keyframes (first frame first), reference video, and
  last 16:9.
- Omit duration and no length in the prompt: 10 s, or the base video's
  length when one is sent.

## Prices (Kling pricing page, in Units; a Unit's money value: not found)

| Case | 720p | 1080p | 4K |
|---|---|---|---|
| Kling 4.0, no input video | 1.0 | 1.5 | 3.5 |
| Kling 4.0, with input video | 0.6 | 0.9 | 2.1 |
| HDR extra (a second) | - | +0.3 | +0.5 |
| Kling 4.0 Flash, no input video | 0.6 | - | - |
| Kling 4.0 Flash, with input video | 0.4 | - | - |

Units a second. With input video the billed seconds are the output
twice over if input is no longer than output, otherwise input plus
output; hence the lower rate. A reseller shows 0.126 USD a second at
720p, 0.189 at 1080p, 0.441 at 4K, which would make one Unit about 0.126
USD; that is inference from a third party, not Kling's statement. Higgsfield
shows 0.126 for Kling 4.0, the same.

## Not found

- Fault list, Arabic text or speech notes, content rules, concurrency
  limit (a separate "Concurrency Rules" page, not read), error codes
  (separate page, not read).

## Differences from Higgsfield's pages

- Higgsfield's 7 elements and 10 reference images match. The maker also
  allows 5 reference videos and 3 voices; Higgsfield's schema summary
  names neither.
