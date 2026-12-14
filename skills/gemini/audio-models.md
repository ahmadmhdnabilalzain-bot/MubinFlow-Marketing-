# Audio, speech and music models

Verified: 2026-12-14. Pages: [S2][S3][S7][S15]. The product's voice and
music route is ElevenLabs; use Gemini audio only where a brief names it
or a test beats it.

Detail: speech in `speech-generation.md`, music in `music-guide.md`,
real-time voice in `live-api.md`, long recordings in `long-media.md`.

## Speech

- `gemini-3.8-flash-tts`: flagship, studio voice, voice design,
  two-speaker screenplay control, regional dialects, 130 languages. Input
  USD 0.50 per million text tokens through 2026 (1.00 from 1 January
  2027); output USD 9.00 per million audio tokens (18.00 from 2027),
  which is USD 0.00225 per 10 s now; audio is 25 tokens a second [S2]
  [S3].
- `gemini-3.8-flash-lite-tts`: cheaper, 101 languages [S2].
- Older TTS preview models (`gemini-3.1-flash-tts-preview`,
  `gemini-2.5-flash-preview-tts`, `-pro-preview-tts`) shut down on 18
  December 2026 [S15].
- Request control: `structured_speech_config` with speakers, voice,
  language and `text_normalization` (`auto`, `enabled`, `disabled`) [S17].

## Transcription

- Newer: `gemini-transcribe-1` (recorded audio up to 8 hours, word times,
  8 speakers, 1,000-term vocabulary, up to 93 languages, USD 1.25 in and
  7.50 out per million tokens, about USD 0.003 a minute) and
  `gemini-transcribe-live-1` (streaming, 8 and 16 kHz, 88 languages, USD
  2.50 and 15.00). The models page now calls `gemini-3.5-transcribe`
  previous generation and advises moving [S2][S3]. The request fields
  were read on the new model's own page on 2026-12-14 and are set out
  in "Gemini Transcribe 1 in use" below [S14615].
- `gemini-3.5-transcribe`: language detection, diarisation, word
  timestamps, custom vocabulary; USD 2.00 per million audio tokens in,
  12.00 text out (about USD 0.005 a minute); live variant for streaming
  [S2][S3][S17].
- `transcription_config`: `language_codes` (BCP-47 hints),
  `custom_vocabulary`, mode `verbatim` or `smart`,
  `timestamp_granularities: ["word"]`, `diarization_mode: "speaker"`
  [S17]. Put brand names and Arabic names in the vocabulary.

## Gemini Transcribe 1 in use (page read 2026-12-14)

From the vendor's transcribe page [S14615]; Interactions API, with the
file uploaded first (`files-api.md`):

- Modes. `verbatim` (default) is a literal transcript and is the only
  mode that allows word times or speaker labels. `smart` removes
  fillers, resolves spoken self-corrections ("Tuesday, actually no,
  Wednesday") and formats lists, dates and currency; it cannot be
  combined with `timestamp_granularities` or `diarization_mode`.
- Diarisation: `mode: {type: verbatim, diarization_mode: speaker}`;
  labels `spk:0`, `spk:1`; up to 8 speakers, on recordings up to 15
  minutes only. Longer: split into 15-minute segments or turn it off.
- Word times: `timestamp_granularities: ["word"]`, for recordings up
  to 8 hours; with diarisation, up to 15 minutes. Without it, each
  `word_info` spans a whole segment. Offsets into the text
  (`start_index`, `end_index`) are UTF-8 byte offsets: slice the
  encoded bytes, or Arabic text will be cut mid-letter.
- Languages: leave `language_codes` empty for detection and
  code-switching, or give BCP-47 hints. The sample table names Arabic
  (Egypt) `ar-EG`; no Gulf locale is shown, so test a real UAE
  recording before promising Gulf Arabic captions
  (`arabic-and-gulf.md`).
- `custom_vocabulary`: up to 1,000 terms; use for brand names, street
  and clinic names, Arabic personal names in both scripts.
- Voice editing (smart mode only): spoken instructions edit dictated
  text or a `source_text` of up to 64 KiB. Each unary call is
  independent: pass the last `output_text` back as `source_text` for
  the next turn.
- Output: `response.output_text`; annotations carry the word data.
- Normalisation: inverse text normalisation is applied ("twenty six
  million dollars" becomes "$26M"), so check that figures in an
  Arabic caption keep the client's form.

### Choosing

- Captions for a reel: verbatim with word times; never smart.
- A meeting or interview for the account manager's notes: smart, on
  the client's consent to record.
- A two-person interview under 15 minutes needing who-said-what:
  verbatim with diarisation and word times together.
- A 40-minute panel: cut into 15-minute pieces for speakers, or take
  one pass for text and times without speakers.
- Not suited: judging pronunciation or accent; it is a transcript,
  not a listening test.

## Music

- `lyria-3.5`: full songs, USD 0.08 a song; `lyria-3-clip-preview`: up to
  30 s, USD 0.04; `lyria-3-pro-preview` is the earlier full-song model
  [S2][S3]. `lyria-realtime-exp` and the Live Music API shut down on 15
  December 2026 with no rerouting [S15].
- Whether a Lyria track may be used in a paid ad, and who owns it, is
  covered by the general output terms only [S12]; clear it with the
  client before release.

## Live models

`gemini-4-live` and `gemini-4-live-translate` serve voice agents and
translation, billed by audio minute or token [S3]. They are not for film
work. See `live-api.md`.

## Audio inside Omni

Omni makes synchronised audio inside the film; audio input and audio
references are unsupported [S1]. For a controlled voice-over or music
bed, mix a separate track in the edit.

## Rate limits

Live models have token-per-minute limits by tier (Gemini 4 Live: Tier 1
250,000 a minute) [S7].

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
