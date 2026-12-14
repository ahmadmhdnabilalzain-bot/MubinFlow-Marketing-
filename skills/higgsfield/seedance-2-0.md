# Seedance 2.0

Verified: 2026-12-10

Read this when 4K, a seed-free older behaviour, or the Mini and Fast
variants are needed. For the newer model read seedance-2-5.md.

## API endpoints

`bytedance/seedance-2.0/text-to-video`, `.../image-to-video`,
`.../reference-to-video` [S12][S26].

Text-to-video schema, read today [S26]:
- `prompt` required; `duration` 4 to 15 (default 5); `resolution`
  480p, 720p (default), 1080p, 4k; `aspect_ratio` 16:9 (default),
  4:3, 1:1, 3:4, 9:16, 21:9; `generate_audio` default true.
- No `bitrate_mode`, `output_format`, `seed` or `negative_prompt`.
- `additionalProperties` false. Public media URLs only.

Image-to-video [S88]: `image_url` (required first frame), optional
`end_image_url`, prompt optional, 4 to 15 s, 480p to 4k, sound flag;
no ratio field. Reference-to-video [S89]: needs a non-empty
`image_urls` (1 to 9) or `video_urls` (1 to 3); audio alone does not
satisfy the requirement; `audio_urls` up to 3; ratios as text; do not
mix reference arrays with `image_url`, `end_image_url` or `video_url`;
reference videos are trimmed to 15 s each; audio files are 2 to 15 s
and 15 s in total.

## Connector view

The connector lists `seedance_2_0` with `mode` `std` (480p to 4k,
needs a Plus plan or higher) or `fast` (480p and 720p, cheaper,
available from the Basic or Starter plan), `genre` hint, and
references: nine pictures across roles, videos and audio 2 to 15 s
each, three each; audio references need at least one picture or video
[S23]. `seedance_2_0_mini` is the cheap variant, 480p and 720p only
[S23]; not used on client work (4db). These plan gates are connector
facts; whether the API honours them is not stated [unverified].

## When 2.0 beats 2.5

- The client's brief asks for 4K in writing (the API lists 2.5 to
  1080p; 4K on 2.5 is unproven) [S26][S14].
- A client approved a look made on 2.0 and wants continuity.

## When it does not

Anything longer than 15 s, edit or extend of existing film (2.5
only), and 4-frame multi-shot continuity beyond what a prompt can
carry. The 4K tier is the costliest on the family: quote before use;
otherwise stay at 1080p (judging-output.md).

## Failure modes

- Asking 4k with 21:9 and 15 s is the largest job on the family: it
  queues longest and costs most; quote it first.
- A prompt that names on-screen text is rendered with errors on
  either version (prompting-video.md).

## Choosing

Re-read 2026-12-14 [S17439]: duration 4 to 15 seconds; 480p, 720p,
1080p and 4k; six aspect ratios; audio on by default.

- A 4K master of a short shot: 2.0, since 2.5 tops out at 1080p.
- A shot over 15 seconds: 2.5, up to 30 [S17436].
- A reference-heavy scene: the 2.5 reference route, within 30
  images, 10 videos and 10 audio files [S17437].
- Not suited: any `asset://` input; both refuse it.
