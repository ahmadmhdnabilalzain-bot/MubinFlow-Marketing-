# Model parameters, dated

Verified: 2026-12-20 (film rows from `generation-specialist`,
`frameworks/model-facts.md`; every ElevenLabs field re-read against
the vendor page on 2026-12-14, S17622 to S17629)

The host supplies, with each task, the current parameter list of the
model it offers: fields, ranges, defaults and the date. Use that
list. When the host supplies none, use this file and write on the
sheet "parameters: pack, 2026-12-20". Never read a provider page at
run time as a step of the job; an agent cannot always do so.

## Sizes

The vertical master is 1080 x 1920, 9:16
(`skills/platform-specs/delivery-ceilings.md`, vertical short). The
pages read give tier names (480p, 720p, 1080p, 4k; 1k, 2k, 4k), and
no page read states the pixel size of a tier. The host's
list must supply it. Choose the smallest tier the host's list says
reaches the master; a film never takes a 4k tier, even when asked
(5ay), and a still takes one only for print, or a crop that truly needs it,
with the reason on the job. If the host gives no sizes, take the tier named
for the master (1080p for a 1080 x 1920 clip) and record the
measured size from the analysis. Never take a tier above it unless
the ceilings file requires it.

## Exclusion fields

Muse Video 2.0 and Happy Wan: no exclusion or negative field is
assumed; put constraint wording inside the prompt, and take a field
only from the host's list. ElevenLabs: see the entries below.

## Rules for every request

1. Set every field that has a costly default explicitly: resolution,
   quality, mode, sound, batch, duration, model id. A default left
   unset is a decision made by someone else and billed to the
   piece. [judgment]
2. A field name is copied from the host's list or from this file,
   never from memory: Muse Video 2.0's image-to-video takes a start
   picture and no end frame; Happy Wan takes both.
3. Media inputs are public HTTPS URLs. A client's file becomes a
   public address only through the host, which gives a short-lived
   URL for a stored file. The agent never uploads a client's
   file anywhere itself. [judgment]
4. A seed is recorded where the model has one. Where the schema has
   none, write "none in its schema".

## Film

Both film models make generated reel films (`LEDGER.md` 4vy, 4wi);
paid use waits for the model's complete guide record (5aw).

Muse Video 2.0:
- Workflows: text to video, references, edit and extend; native sound.
- Duration 4 to 30 seconds; 720p only; image to video takes a start
  picture, with no end frame
  (https://fal.ai/models/meta/muse-video-2/image-to-video/api, read
  2026-12-24).
- References: up to 20 pictures, 5 videos and 5 audio files.
- The cheaper per second. Price decides only between equals: the
  model is chosen per shot from kept results, else one small costed
  test (5av).

Happy Wan:
- Workflows: text to video, image to video, first and last frame,
  references, edit and extend; native sound.
- Duration 2 to 45 seconds; up to 1080p.
- References: up to 50 pictures, 10 videos and 10 audio files.
- Needed when a shot needs an end frame or a single clip over 30
  seconds; a 720p shot may be resized to 1080p, so size alone does
  not choose it.

Costly defaults to set on both: resolution, sound, duration, model id.
Seed: record it where the host's list gives one; otherwise write
"none in its schema". Editing and extending are separate paid calls
and count as steps.

## Account limits and retries

Concurrency is the account's limit; requests above it queue and start by
themselves. Send one idempotency key per attempt; the same key with a
changed body is refused. Failed or moderated requests are not charged
by the host's meter. The host's list and the code estimate state the
rest.

## ElevenLabs

- Speech (`POST /v1/text-to-speech/{voice_id}`) [S9][S17627]: set `model_id`
  to `eleven_v4` (the adapter does not offer Multilingual v2; the
  maker also lists it and `eleven_flash_v2_5`).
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
- Muse Video 2.0 stops at 720p: its shot may be enlarged to 1080p by a
  plain resize, never by a generation upscaler.
- Two pages disagreeing (effect length 0.1 or 0.5 seconds): use the
  stricter and say so on the sheet.
- Never set a field because it exists: `style_strength` does nothing
  today, so setting it only suggests control the model does not give.
- Never read a vendor page at run time: this file is read by the lead
  on the date above and carries the date to the sheet.
