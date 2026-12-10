# Wan and Happy Horse

Verified: 2026-12-10

Read this to use Alibaba's film models served by Higgsfield: Wan 3.0,
Wan 3.0 Prime, Wan 2.7, Wan 2.6, Happy Horse 1.0 and HappyHorse 1.1
[S12]. Figures are from the product's catalogue table read 2026-12-06
unless a source tag says otherwise [table][unverified].

## Wan 3.0 and Wan 3.0 Prime

- Endpoints `alibaba/wan-3.0/{text-to-video,image-to-video,
  reference-to-video}` and `alibaba/wan-3.0-prime/...` [table].
- 2 to 30 s; resolutions 480p, 720p, 1080p; ratios 16:9, 4:3, 1:1,
  3:4, 9:16 and `adaptive`; `seed`; `generate_audio` [table].
- Image-to-video takes `image_url` and `end_image_url`; reference-
  to-video takes up to 10 pictures, 5 videos and 5 audio files
  [table].
- Console rates start lower than Seedance 2.5 (Wan 3.0 about USD
  0.0375 a second, Prime 0.051, from rates) [table]; a tier and
  length price is not on the pages: quote.

## Wan 2.7 and 2.6

- Wan 2.7: 2 to 15 s, 720p and 1080p, `seed`, first and last frame,
  one audio input; text-to-video ratios 16:9, 9:16, 1:1, 4:3, 3:4
  [table].
- Wan 2.6: 5, 10 or 15 s; text-to-video 720p and 1080p; one audio
  input; reference-to-video needs source `video_urls` [table].
- The connector calls Wan 2.6 "open-weight, stylized, experimental"
  with only 16:9, 9:16, 1:1 [S23].

## Happy Horse 1.0 and 1.1

- Text 3 to 15 s with ratios 16:9, 9:16, 1:1, 4:3, 3:4; image-to-
  video 2 to 15 s; 720p and 1080p; `seed`; no sound field; reference-
  to-video exists [table].
- Console rate from about USD 0.14 a second [table].

## Choosing

- Wan 3.0 for longer clips (to 30 s) at a low rate, and for
  reference-driven shots with audio.
- Seedance 2.5 when motion polish and audio matter more than rate.
- Happy Horse as a second opinion on a hard motion prompt.
Run both on the same prompt at 720p for 5 s as a draft pair before
committing [judgment].

## Craft and failure modes

- `adaptive` ratio follows the first frame; use it when the picture
  ratio is fixed by the brand.
- Open-weight lineage tends to stylise: for photoreal product work
  expect plastic skin and glossy surfaces; prefer a reference picture.
- Reference lists above the page maximum are 422.
- No negative prompt is documented anywhere in this family
  [unverified]; put exclusions in positive words.
