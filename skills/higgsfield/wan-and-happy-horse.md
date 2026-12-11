# Wan and Happy Horse

Verified: 2026-12-10

Read this to use Alibaba's film models served by Higgsfield: Wan 3.0,
Wan 3.0 Prime, Happy Wan, Wan 2.7, Wan 2.6, Happy Horse 1.0 and
HappyHorse 1.1 [S12]. Every endpoint below was read on its own page,
except Happy Wan, which is a connector entry (see its section).

Lengths, one statement: Wan 3.0 and Prime 2 to 30 s (or smart length,
billed as 10 s); Happy Wan and Prime 2 to 45 s. Wan 3.0 is not Happy
Wan: do not read one's ceiling into the other.

## Wan 3.0 and Wan 3.0 Prime

Endpoints `alibaba/wan-3.0/{text-to-video,image-to-video,reference-
to-video}` and the same three under `alibaba/wan-3.0-prime/`. The
Prime pages show the same fields as Wan 3.0 [S77][S78][S79][S40].
- Shared fields: `prompt` (required on text and reference; required on
  image too); `duration` 2 to 30 s, default 5; `resolution` 480p,
  720p, 1080p (default 1080p); `aspect_ratio` 16:9, 4:3, 1:1, 3:4,
  9:16 or `adaptive` (default); `generate_audio` default true;
  `enable_thinking` default false; `seed` 0 to 2,147,483,647 (a seed
  of 0 is accepted but only a nonzero seed is forwarded).
- Image-to-video adds `image_url` (required first frame) and
  `end_image_url` (last frame); reference arrays belong to the
  reference endpoint [S78].
- Reference-to-video: `image_urls` up to 10; `video_urls` up to 5,
  each 1 to 30 s, 30 s in total; `audio_urls` up to 5, WAV or MP3,
  30 s in total; `file_url` (one document: docx, xlsx, pptx, pdf,
  md) or `link_url` (one public page) force deep thinking, `file_url`
  wins when both are sent; only `prompt` is required [S40][S79].
- Console rates start at USD 0.0375 a second for Wan 3.0 and 0.051
  for Prime [S97]; credit prices are in pricing-and-estimates.md.

## Happy Wan and Happy Wan Prime

Connector ids `happy_wan` and `happy_wan_prime`.

Read 2026-12-11 by `models_get` on the connector and from the maker's
Model Studio page; the API developer pages do not document either
model, so the REST field names are not found. Never copy a connector
field into an API body; quote on the door in use (mcp-and-console.md).
- Is for: one long, multi-shot, performance-led film in one pass, the
  owner's reference [S88][S89]: 30 to 45 s, six to nine shots, one cast,
  sound native. Never for one short shot: a simpler model does it.
- `mode` `generate` (default), `video_edit`, `video_extend`; `duration`
  whole seconds 2 to 45, default 5 (an edit takes the source's length);
  `resolution` 480p, 720p (default), 1080p; `generate_audio` default
  true; ratios auto, 21:9, 16:9, 4:3, 1:1, 3:4, 9:16. Set the ratio in
  the field: the prompt line alone did not set the frame [S88][S89].
- Media: `start_image` (cannot join reference media), `end_image`
  (alone is fine), `image_references` 50, `video_references` 10 (45 s
  in all; an edit needs exactly one; an extension continues the
  first), `audio_references` 10 (2 to 45 s each).
- Price: "from USD 0.050 a second" is the 480p standard row. The maker's
  page lists 0.10 at 720p and 0.20 at 1080p (Prime 0.14 and 0.28 out),
  so a 45 s 1080p standard clip is USD 9.00, Prime 12.60. Quote before
  use; four free 1080p generations on every plan (public page).
- Prime is "the fast version with the same capabilities" per the
  maker; the connector shows identical schemas. Prove on one shot.
- Not found: REST body names, a price per size on Higgsfield, faults
  beyond the viewed samples. House rules: 1080p for delivery, no 480p
  draft (4db), no 4K (4dc).

## Wan 2.7

- Text-to-video `wan/v2.7/text-to-video` [S47]: 2 to 15 s; 720p or
  1080p; ratios 16:9, 9:16, 1:1, 4:3, 3:4; `audio_url`; `seed` 1 to
  2,147,483,646; `prompt_extend`; `negative_prompt`.
- Image-to-video [S83]: prompt optional; `image_url` required;
  `end_image_url`; `audio_url`; `prompt_extend`; `negative_prompt`;
  2 to 15 s; 720p or 1080p.
- Reference-to-video [S84]: a non-empty `image_urls` or `video_urls`;
  the combined number of references must not exceed 5 (a limit not in
  the stored schema); 2 to 10 s; ratios 16:9 or 9:16 only.

## Wan 2.6

- Text-to-video `wan/v2.6/text-to-video` [S80]: `duration` 5, 10 or
  15; 720p or 1080p; `audio_url`; `multi_shots` (also switches on
  `prompt_extend`); `seed` -1 to 10,000,000. Ratio field: none shown.
- Image-to-video [S81]: 480p, 720p, 1080p; `image_url`; no last
  frame; images are resized to at most 1,440 px; `negative_prompt`.
- Reference-to-video [S82]: one to three `video_urls` (required);
  `duration` 5 or 10 only; ratios 16:9, 9:16, 1:1, 4:3, 3:4.

## Happy Horse 1.0 and HappyHorse 1.1

- Text-to-video, 1.0 and 1.1 [S85][S86]: `prompt` (empty is
  rejected); `duration` 3 to 15; `resolution` 720p or 1080p (default
  720p on 1.0, 1080p on 1.1); ratios 16:9, 9:16, 1:1, 4:3, 3:4;
  `seed` 1 to 2,147,483,646. No sound field.
- Image-to-video 1.1 [S87]: prompt optional, one first-frame
  `image_url`, no last frame, 2 to 15 s.
- Reference-to-video 1.1 [S41]: 1 to 9 pictures, no reference video.
- Console rate from USD 0.14 a second (1.0 and 1.1), Wan 2.7 from
  0.075, Wan 2.6 from 0.0752 [S97].

## Choosing

- Happy Wan for 30 to 45 s in one pass with one cast.
- Wan 3.0 for clips up to 30 s, references with audio, and a low
  rate; keep `enable_thinking` off unless a document or link is the
  brief (it is forced on by them, with price effect not stated).
- Seedance 2.5 when motion polish and sound matter more than rate.
- Happy Horse as a second opinion on a hard motion prompt.
Do not render a draft pair at a cheaper tier (4db): choose the model
from the brief and render once at the delivery tier [judgment].

## Craft and failure modes

- `adaptive` ratio follows the first frame; use it when the picture
  ratio is fixed by the brand.
- Open-weight lineage tends to stylise: for photoreal product work
  expect glossy surfaces; add a reference picture [judgment].
- Negative prompts exist on Wan 2.6 image and 2.7 pages, not on Wan
  3.0 or Happy Horse: put exclusions in positive words there.
- Reference limits are enforced at submission even where the stored
  schema omits them (Wan 2.7, HappyHorse): read the usage notes.
- Seed 0 on Wan 3.0 is silently dropped; Wan 2.6 allows -1.
