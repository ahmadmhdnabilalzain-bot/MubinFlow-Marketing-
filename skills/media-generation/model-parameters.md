# Model parameters, dated

Verified: 2026-12-14 (every Higgsfield and ElevenLabs
field below re-read against the vendor page that day, S17600 to S17629)

The host supplies, with each task, the current parameter list of the
model it offers: fields, ranges, defaults and the date. Use that
list. When the host supplies none, use this file and write on the
sheet "parameters: pack, 2026-12-14". Never read a provider page at
run time as a step of the job; an agent cannot always do so.

## Sizes

The vertical master is 1080 x 1920, 9:16
(`skills/platform-specs/delivery-ceilings.md`, vertical short). The
pages read give tier names (480p, 720p, 1080p, 4k; 1k, 2k, 4k), and
Marketing Studio says only that exact pixels depend on the aspect
ratio [S22]; no page read states the pixel size of a tier. The host's
list must supply it. Choose the smallest tier the host's list says
reaches the master; a 4k tier needs the client's brief to ask for 4K in
writing. If the host gives no sizes, take the tier named
for the master (1080p for a 1080 x 1920 clip) and record the
measured size from the analysis. Never take a tier above it unless
the ceilings file requires it.

## Exclusion fields

Seedance 2.0, Kling 3.0, Kling O3, Soul 2 and Marketing Studio
Image: no exclusion or negative field in the schemas read; Seedance
takes constraint wording inside the prompt [S23]. Seedance 2.5, Grok
Image, Cinema Studio and every family only named in this pack: no
statement was found; the host's list decides. ElevenLabs: see the
entries below.

## Rules for every request

1. Set every field that has a costly default explicitly: resolution,
   quality, mode, sound, batch, duration, model id. A default left
   unset is a decision made by someone else and billed to the
   piece. [judgment]
2. A field name is copied from the host's list or from this file,
   never from memory: Kling 3.0 uses `image_url` and `last_image_url`
   while Kling O3 uses `first_frame_url` and `last_frame_url` [S19][S20].
3. Media inputs are public HTTPS URLs. A client's file becomes a
   public address only through the host, which gives a short-lived
   URL for a stored file [S40]. The agent never uploads a client's
   file anywhere itself. [judgment]
4. A seed is recorded where the model has one. Where the schema has
   none, write "none in its schema".

## Higgsfield video

Seedance 2.0 (`/bytedance/seedance-2.0/...`) [S15][S16][S17]
(re-read [S17600][S17601][S17602]):
- Workflows: text to video, image to video, reference to video.
- `duration` integer 4 to 15, default 5. `resolution` 480p, 720p,
  1080p, 4k; default 720p. `generate_audio` default true.
- `aspect_ratio` (text and reference workflows) 16:9, 4:3, 1:1,
  3:4, 9:16, 21:9; default 16:9. Image to video has no aspect field:
  framing follows `image_url`. `end_image_url` optional last frame.
- Reference workflow: `image_urls` 1 to 9, `video_urls` 1 to 3,
  `audio_urls` 1 to 3; audio alone is not enough; reference audio is
  normalised to 2 to 15 seconds each and 15 in total; do not mix
  these arrays with `image_url` or `end_image_url`.
- Prompt: image to video optional, text to video required; no
  length limit stated. Seed: none in its schema.
- Costly defaults to set: `resolution`, `generate_audio`, `duration`.
- Re-read 14 Dec: every range, default and array limit above matched
  the three pages; `prompt` has no stated maximum.

Seedance 2.5 [S32][S17609]: workflows text, image, reference, video
edit and extend; use only when the host lists its parameters. Editing
and extending are separate paid calls and count as steps. Video edit
and extend take `resolution` 480p, 720p or 1080p (default 720p), `bitrate_mode`
`standard` or `high` (default high: set it) and `generate_audio`
(default true) [S17610][S17611]; extend `duration` 4 to 30 (default 5);
edit takes no `duration`. `asset://` references are refused: use public
HTTPS URLs.

Kling 3.0 (`/kling-video/v3.0/{std,pro,4k}/...`, `v3.0-turbo`)
[S18][S19][S33]:
- `duration` 3 to 15, default 5. `sound` on or off, default on.
  `cfg_scale` 0 to 1, default 0.5. `aspect_ratio` (text to video)
  16:9, 9:16, 1:1; default 16:9. Image to video has no aspect field
  in its schema; the shape follows the start image. [judgment]
- Prompt: top-level, at most 2,500 characters, longer truncated.
  Multi-shot: `multi_shots` true with 1 to 6 objects, each prompt at
  most 512 characters and 1 to 15 seconds; lengths are summed and
  billed and the top-level duration does not override the sum. The
  top-level prompt must be non-empty even then.
- `elements` are Kling element ids that must belong to the account.
- Seed: none in its schema. Costly defaults to set: tier (std, pro,
  4k, turbo), `sound`, `duration`.

Kling O3 first and last frame (`/kling-video/o3/first-last-frame`)
[S20][S34] (re-read [S17605]):
`first_frame_url` required, `last_frame_url` optional,
`mode` std, pro or 4k (default pro), `sound` default off, duration
3 to 15 (default 5), aspect 16:9, 9:16, 1:1 (no default). Same prompt
limits as Kling 3.0. Seed: none in its schema. Set `mode`
explicitly: the default is the middle tier.

Cinema Studio 4.0 (`/higgsfield/cinema-studio/4.0`) [S35][S17608]:
`duration` 4 to 30 (default 5); `resolution` 480p or 720p only (default
720p), so it cannot reach a 1080 x 1920 master; `aspect_ratio` default
16:9; `generate_audio` default true. Creative controls (`era`,
`genre`, `light`, `pacing`, `camera_lens`, `camera_model`,
`camera_aperture`, `camera_movement`, `color_palette`) are omitted to let
the model choose; the word "auto" is refused. Text to
video without references; with any media array it is reference to
video; at most 30 images, 10 videos, 10 audio files, 50 items total;
references in the prompt as `<<<image_1>>>` style tokens. Editing
and extension use Seedance 2.5 endpoints.

## Higgsfield image

Soul 2 (`/higgsfield-ai/soul/v2/standard`) [S21][S17606]:
- `aspect_ratio` default 1:1 (9:16, 16:9, 4:3, 3:4, 2:3, 3:2).
  `resolution` 720p or 1080p, default 720p. `batch_size` 1 or 4,
  default 1: always 1. `seed` 1 to 1,000,000, random by default.
- `enhance_prompt` default false, yet the page says short prompts
  using the general style can be enhanced automatically anyway: write
  a full request so nothing is rewritten for you.
- `custom_reference_id` needs a completed character the account
  owns; strength above 0 and up to 1 (0 fails at runtime).
  Training a character is a paid step and counts.
- `style_id` has a default style; `style_strength` is accepted but has
  no effect today: do not set it and do not report it as a lever.
  `seed` may not be sent as null.
- Costly defaults to set: `resolution`, `batch_size`.

Marketing Studio Image (`/marketing-studio/image`) [S22][S17607]:
- Prompt 1 to 5,000 characters. `quality` low, medium, high; default
  high. `resolution` 1k, 2k, 4k; default 2k (pixel size depends on
  aspect). `aspect_ratio` auto, 1:1, 3:2, 2:3, 4:3, 3:4, 16:9, 9:16,
  21:9; default auto, which is square when enhancement is off.
  `moderation` auto or low. `enhance_prompt` default false.
- `image_urls` up to 16 for editing (JPEG, PNG, WebP). Enhancement
  needs a `preset_id`, 1 or 2 images and `quality` high.
- Seed: none in its schema. Costly defaults to set: `quality`,
  `resolution`, `aspect_ratio`.

Grok Image 2.0 [S17616]: `quality` low or medium (default medium),
`resolution` 1k or 2k (default 1k), `aspect_ratio` default auto, up to 10
`image_urls`, one image per request, no batch field.

Genjutsu (restyle, motion transfer, object swap) take `resolution` 480p,
720p or 1080p, default 720p [S17613][S17614][S17615]: set it.

## Account limits and retries

Concurrency is the account's limit; requests above it queue and start by
themselves; a full queue returns 429 with `Retry-After` [S17617]. Send an
`Idempotency-Key` of 1 to 255 visible ASCII characters per attempt; the
same key with a changed body returns 422 [S17618]. A presigned upload URL
expires after one hour [S17619]. Failed or moderated requests are not
charged; finished files are kept seven days (S14521).

## ElevenLabs

- Speech (`POST /v1/text-to-speech/{voice_id}`) [S9][S17627]: set `model_id`
  (`eleven_v4`, `eleven_multilingual_v2`, `eleven_flash_v2_5`).
  `voice_settings`: `stability` default 0.5, `similarity_boost`
  default 0.75, `style` default 0, `speed` default 1,
  `use_speaker_boost` default true. On v4 the Style and Speed
  controls are not available [S2][S17628]; the API default `model_id`
  is `eleven_multilingual_v2`, so set it. `seed` 0 to 4,294,967,295, best
  effort. `apply_text_normalization` auto, on or off, default auto.
  `output_format` default `mp3_44100_128`; higher bit rates and PCM
  need higher plans. Up to 3 pronunciation dictionary locators.
  `language_code` is not supported for multilingual_v2 models.
- Sound effects [S3][S17622][S17623]: `text`; `model_id` set explicitly
  (`eleven_text_to_sound_v3`; the API default is deprecated v2);
  `duration_seconds` unset means the model guesses, so set it, from
  0.5 to 30 (the capability page says 0.1: the pages disagree, use
  the stricter; 14 Dec: the API page still says 0.5, the capability page
  0.1, and it prices 40 credits a second when a length is set);
  `loop` default false; `prompt_influence` 0 to 1,
  default 0.3. No exclusion field.
- Music (`POST /v1/music`) [S38][S17625]: `model_id` default is `music_v1`,
  which is deprecated: always set `music_v2_5`. Prompt route:
  `prompt`, `music_length_ms` 3,000 to 600,000 (pages elsewhere say 5
  minutes: ask for 300,000 or less), `force_instrumental`; no
  exclusion field; `seed` cannot be used with a prompt. Composition
  plan route: chunks with `positive_styles` and optional
  `negative_styles`; `seed` allowed. `sign_with_c2pa` for mp3.
  `output_format` auto gives mp3_48000_192 on
  v2 models. `music_v1` is removed on 31 January 2027 [S17624].
- Transcription for checks: Scribe v3 by the product's analysis [S7][S17629].

## Choosing

- Take sizes, ranges and defaults from the host's list first; this file
  is the fallback and carries its own date. When the two disagree, the
  host's list wins and the sheet says so.
- A field with a costly default is set even when the default looks
  right: the default is the vendor's and can move between reads.
- A model that cannot reach the master (Cinema Studio stops at 720p) is
  chosen only when the brief allows a smaller file; do not upscale to
  rescue the choice (transformations.md).
- Two pages disagreeing (effect length 0.1 or 0.5 seconds): use the
  stricter and say so on the sheet.
- Never set a field because it exists: `style_strength` does nothing
  today, so setting it only suggests control the model does not give.
- Never read a vendor page at run time: this file is read by the lead
  on the date above and carries the date to the sheet.
