# The product's adapter

Verified: 2026-12-10 against the repository files named below.

The product calls ElevenLabs only through `packages/media-gen`: three
adapters (`eleven-voice.ts`, `eleven-music.ts`, `eleven-sound.ts`), one
shared poster (`eleven-common.ts`), model data (`eleven-models.ts`) and
a price table (`prices-eleven.ts`). It sends the key in the `xi-api-key`
header and never shows it. No relay address or key is written here.

## What it does today

Speech (`kind: voice`):
- Models offered: `eleven_v4`. `eleven_v4_turbo` is recognised but
  refused until its request limit is found on a page. Multilingual v2 is
  refused because `language_code` is not supported on it.
- Request: `POST /v1/text-to-speech/{voice}?output_format=mp3_44100_128`
  with `text`, `model_id`, `language_code` (`en`, `ar`, `hi` or `ur`)
  and, if set, `seed`.
- Refuses: any format but mp3; a missing voice; a language other than
  English, Arabic, Hindi or Urdu; the form `gulf`; text over 10,000
  characters.
- Estimate: characters times USD 0.00008.

Music (`kind: music`):
- Models: `music_v2_5`, `music_v2`; `music_v1` is refused (removed
  2027-01-31).
- Request: `POST /v1/music?output_format=mp3_48000_192` with `prompt`,
  `music_length_ms`, `model_id`, `force_instrumental` and
  `sign_with_c2pa: true`.
- Refuses: a format other than mp3; no length; under 3 or over 300
  seconds; a `seed` (not allowed with a prompt).
- Estimate: USD 0.15 per whole minute, rounded up.

Sound (`kind: sound`):
- Model: `eleven_text_to_sound_v3`; v2 refused (removed 2027-03-01).
- Request: `POST /v1/sound-generation?output_format=mp3_44100_128` with
  `text`, `duration_seconds`, `model_id` and `loop` when asked.
- Refuses: not mp3; no length; outside 0.5 to 30 seconds; a seed.
- Estimate: a flat USD 0.12 a call, whatever the length.

Shared behaviour: a 401 or 403 is reported as a key problem, naming the
secret and not its value; any other non-2xx is reported as the status
plus `code: message` with the key scrubbed; a 2xx that is not audio is a
refusal; an empty body after a 2xx is reported as charged; an exception
with no answer is reported as "charge unknown". There is no retry on
any failure by design, because a retry may double the charge. Cost is by
table, never from the response.

## What it cannot do yet

Speech:
- No `voice_settings` (stability, similarity, clone strength), so every
  call uses the stored voice settings.
- No `previous_text`, `next_text` or request-id stitching for long
  scripts; no pronunciation dictionaries; no `apply_text_normalization`;
  no `audio_effects`; no output other than mp3 44.1 kHz at 128 kbps.
- No `eleven_v4_turbo`, `eleven_v3`, Flash or Multilingual v2.
- No Gulf-form selection (the platform names none) and no language but
  `en`, `ar`, `hi` and `ur`; others the v4 page lists are refused.
- No dialogue endpoint, no voice design, no voice cloning, no voice
  changer, no isolation, no transcription or alignment, no dubbing.
- Request ids and `request_id` from errors are not carried back as
  fields; the error text holds `code: message`.

Music: no composition plan, no finetune id, no audio reference, no
inpainting (`store_for_inpainting`), no wav or other formats, no
tracks over 300 seconds, no `prompt` plus `seed`.

Sound: no `prompt_influence`, no wav, no seeds.

## How to plan around the gaps

1. Anything the adapter refuses is an explicit change request to the
   product; never route around the adapter by hand-calling the
   platform with a key.
2. Need stability control or pronunciation dictionaries: record the
   need, call it a gap, and use script edits (spelling, tags,
   punctuation) in the meantime; see the prompting and normalisation
   files.
3. Need Gulf Arabic: the adapter refuses form `gulf`; deliver `ar` (standard
   form) and put it through the attested-usage voice step before release (see
   [arabic-and-gulf.md](arabic-and-gulf.md)).
4. A music track beyond 300 seconds or a stem: not possible; build from
   several tracks.
5. Voices: the adapter takes a voice id the provider gave; the agent
   cannot list or audition voices. The client names the voice id (their
   brand voice or a shortlisted one); the agent does not pick by ear.
6. Price drift: `prices-eleven.ts` was read on 2026-12-06; the pack's
   figures are from 2026-12-10. If they differ, report the delta.

## Wiring a new feature (for the change request)

A request for a new capability names: the endpoint and page, the fields
needed, the refusal rules, the price row and how cost is known, and one
test with a mocked HTTP answer. The adapters keep every model name and
its page as data in `eleven-models.ts`.
