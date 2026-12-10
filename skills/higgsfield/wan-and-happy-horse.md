# Wan and Happy Horse

Verified: 2026-12-10

Read this to use Alibaba's film models served by Higgsfield: Wan 3.0,
Wan 3.0 Prime, Wan 2.7, Wan 2.6, Happy Horse 1.0 and HappyHorse 1.1
[S12]. Figures are from the product's catalogue table read 2026-12-06
unless a source tag says otherwise [table][unverified].

## Wan 3.0 reference-to-video, read today [S40]

Endpoint `alibaba/wan-3.0/reference-to-video`; only `prompt` is
required, reference media are optional.
- `duration` 2 to 30 s, default 5; `resolution` 480p, 720p, 1080p
  (default 1080p); `aspect_ratio` 16:9, 4:3, 1:1, 3:4, 9:16 or
  `adaptive` (default).
- `image_urls` up to 10; `video_urls` up to 5, each 1 to 30 s and 30 s
  in total; `audio_urls` up to 5, WAV or MP3, 30 s in total.
- `file_url` (one document: docx, xlsx, pptx, pdf, md) or `link_url`
  (one public page): either forces deep thinking; `file_url` wins if
  both are sent; not combinable.
- `enable_thinking` boolean, default false; `generate_audio` default
  true; `seed` 0 to 2,147,483,647, but only a nonzero seed is
  forwarded today.
- Wan 3.0 text and image and the Prime family were not re-read:
  [table][unverified] 2 to 30 s, 480p to 1080p, ratios incl.
  `adaptive`, first and last frame on image-to-video. The console
  starts Wan 3.0 about USD 0.0375 a second and Prime 0.051 [table].

## Wan 2.7 and 2.6

- Wan 2.7 text-to-video read today [S47]: `wan/v2.7/text-to-video`;
  `duration` 2 to 15 (default 5); `resolution` 720p (default) or
  1080p; `aspect_ratio` 16:9 (default), 9:16, 1:1, 4:3, 3:4;
  `audio_url` (driving audio, one file); `seed` 1 to 2,147,483,646;
  `prompt_extend` (default false); `negative_prompt` (free text).
  First and last frame on image-to-video [table][unverified].
- Wan 2.6: 5, 10 or 15 s; text-to-video 720p and 1080p; one audio
  input; reference-to-video needs source `video_urls` [table].
- The connector calls Wan 2.6 "open-weight, stylized, experimental"
  with only 16:9, 9:16, 1:1 [S23].

## HappyHorse 1.1 reference-to-video, read today [S41]

Endpoint `alibaba/happy-horse/v1.1/reference-to-video`:
- `prompt` and `image_urls` required; 1 to 9 pictures, enforced at
  submission though the stored schema sets no limits; reference
  videos are unsupported.
- `duration` 2 to 15, default 5; `resolution` 720p or 1080p (default
  1080p); `seed` 1 to 2,147,483,646.
- No sound, ratio or negative field on this workflow.
Text and image workflows and Happy Horse 1.0: [table][unverified]
text 3 to 15 s with five ratios, image 2 to 15 s, no sound field;
console rate from about USD 0.14 a second.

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
- Two Wan 3.0 traps from its page: a document or link forces deep
  thinking (slower, costlier, price not given), and seed 0 is
  silently dropped [S40].
- Wan 2.7 has `negative_prompt` and `prompt_extend` [S47]; Wan 3.0
  reference and HappyHorse 1.1 reference show neither [S40][S41]:
  put exclusions in positive words there.
