# Finishing tools from the maker: ElevenLabs (KT4)

Read on 2026-12-11 from the maker's own pages, `elevenlabs.io/docs`
(dubbing, dubbing quickstart, voice changer, legacy dubbing create),
`elevenlabs.io/pricing/api`, the dubbing API and voice isolator
pages. No sign-up, no key, no paid call. A fact the pages do not state
is "not found". Our adapters `eleven-dub.ts` and `eleven-prices.ts`
were read for comparison; this file adds, it does not edit them.

## Dubbing

- Two models. Dubbing v2 (alpha at the time of reading) is the default
  of the app and the project API. Dubbing v1 is the legacy model and
  the only way to a Dubbing Studio project; Studio is in maintenance
  mode (fixes only; 1 GB and 45 minutes).
- Project flow (v2): create a project with one source, wait until its
  source is transcribed (`queued`, `preparing`, `ready`, `failed`),
  add one language target per language, poll the target, download.
  Creating a project charges one language up front; the first language
  added uses that charge. If a language fails, add it again to the same
  project; a new project is only for a project that itself failed.
- The older one-call `POST /v1/dubbing` (multipart: `file`,
  `source_url`, `source_lang` default `auto`, `target_lang` required,
  `num_speakers`, `watermark`, `start_time`, `end_time`,
  `highest_resolution`, `drop_background_audio`, `dubbing_studio`,
  `disable_voice_cloning`, `mode` automatic or manual, CSV fields) is
  marked deprecated on its page. Reply: `dubbing_id` and
  `expected_duration_sec`. Our adapter rightly avoids it.
- Languages: 90 or more. Tags are BCP-47. Arabic is `ar` with one
  dialect, `ar-EG` (Egyptian). No Gulf, Emirati or Saudi tag is listed.
  A Gulf dub is therefore Modern Standard or generic Arabic unless the
  voice itself carries the accent; treat as untested. v1 lists `ar`
  only. Hindi, Urdu, Persian, Tagalog and English variants (`en-GB`,
  `en-US`, `en-AU`, `en-CA`) are listed, useful for UAE audiences.
- Cloning strength: 0 to 10, default 7 in the app. Higher keeps more of
  the speaker and can carry the source accent into the new language.
- Limits: source up to 3 GB by API (1 GB, 180 minutes in the app); 32
  speakers a file; source video to 4K. Three jobs at once on every
  self-serve plan, 10 on Enterprise (`too_many_concurrent_requests`).
- Output: the dubbed video is a preview, usually 1080p, audio stereo at
  most on v2 (mono on v1); 5.1 is not kept. The page says to download
  the dubbed audio and lay it over the original film. Background sound
  is kept. Live dubbing: not available.
- Edits: transcript editing and regeneration through the API are
  Enterprise only; free plans get a watermark, paid plans do not.
- Money: the dubbing API page says Dubbing v2 starts at USD 2.20 a
  minute of source, per target language. The app uses credits (2,000 a
  minute with watermark, 3,000 without, on v1). Failed v2 jobs are not
  charged.
- Re-read 2026-12-11 (`elevenlabs.io/pricing/api`, card and FAQ):
  Dubbing v2 USD 2.20 a minute; Dubbing v1 automatic USD 0.33 a
  minute with a watermark and USD 0.50 without; Dubbing Studio USD
  0.50 a minute and legacy. Billing is per source minute per target
  language (10 minutes in 3 languages is 30 minutes). So the earlier
  0.33 was the watermarked rate only. `eleven-prices.ts` now holds
  `dubbing_v1` at 0.50 (no watermark, never low), `dubbing_v1_watermark`
  at 0.33 and `dubbing_v2` at 2.20. Part-minute rounding: not found.
- The signed output link lasts about an hour; fetch the target again
  for a new one.

## Voice changer (speech to speech)

- Models: `eleven_voice_changer_v2` (the API default, speech and
  singing, 48 kHz out), and two deprecated v1 models,
  `eleven_multilingual_sts_v2` and `eleven_english_sts_v2`.
- v2 controls (v2 only; a non-default value on v1 is an error):
  `voice_changer_mode` (`speech` default, `singing`);
  `pitch_shift_semitones` -24 to 24 (singing only);
  `accent_strength` 0 to 1 and `target_accent` (american, british,
  australian, canadian, indian, nigerian, scottish, south_african);
  `melody_strength` 0 to 1 and `cadence_strength` 0 to 1 (speech
  only; cadence changes the length of the output). A control with the
  wrong mode is an error. No Arabic or Gulf accent is offered.
- Other fields on the page: `remove_background_noise`, `voice_id` (any
  cloned or designed voice), `output_format` (ask for `wav_48000` to
  get 48 kHz; default `mp3_44100_128`).
- Limits: a segment is at most 5 minutes; uploads are checked for
  copyrighted music (`400 copyrighted_material_detected`). For singing,
  send clean vocals. Falsetto is not captured; make several takes.
- Languages: the page lists 29 for the v1 multilingual model, among
  them Arabic (Saudi Arabia, UAE). The language list for v2: not found.
- Money: 1,000 characters of credit for each minute of audio on both
  generations. Dollar rate, confirmed 2026-12-11 on
  `elevenlabs.io/pricing/api` (Voice Changer card and FAQ): USD 0.12 a
  minute, the same as Voice Isolator and Sound Effects. Matches
  `eleven-prices.ts`. Part-minute rounding: not found.

## Gulf Arabic availability (read 2026-12-11)

- Text to speech: Eleven v4 and v4 Turbo list Arabic as `ar` among 90+
  languages; v3 lists Arabic too; Multilingual v2 lists "Arabic (Saudi
  Arabia, UAE)" (help page "What languages do you support?"). A
  separate Gulf or Emirati dialect tag: not found. Whether a given
  voice speaks Gulf dialect rather than Modern Standard: not found;
  listen first.
- Dubbing: v1 lists `ar` only (docs, dubbing capabilities page). v2
  lists `ar` and `ar-EG` (Egyptian), read 2026-12-11 earlier; no Gulf
  tag. Gulf dialect output: not found.
- Voice changer: the 29-language list for the multilingual model names
  "Arabic (Saudi Arabia, UAE)". The language list for
  `eleven_voice_changer_v2`: not found. No Arabic accent control
  (`target_accent` has none).
- Rule: never promise a Gulf accent from any of the three; plan a
  native listen.

## Voice isolator

- Removes ambient sound, reverb and interference. Files up to 500 MB or
  one hour; input AAC, AIFF, OGG, MP3, OPUS, WAV, FLAC, M4A.
- Price on the API page: USD 0.12 a minute; the docs say 1,000
  characters of credit a minute. Matches `eleven-prices.ts`.

## For our system (UT)

- Dub: use the project flow, price at USD 2.20 times source minutes
  times languages (never less than one language), refuse above three
  jobs in flight, refuse a source over 3 GB.
- For Arabic dubs aimed at Gulf viewers, plan a native listen before
  delivery: the tag list has Egyptian only. Lip-sync after the dub is a
  separate Sync job (see `finish-sync.md`).
- Voice change: send speech mode with `remove_background_noise` for
  field recordings; never promise a Gulf accent.
