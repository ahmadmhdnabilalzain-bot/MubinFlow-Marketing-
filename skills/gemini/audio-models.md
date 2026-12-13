# Audio, speech and music models

Verified: 2026-12-10. Pages: [S2][S3][S7][S15]. The product's voice and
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
  below were read for the older model: check them on the new model's page
  before coding [unverified].
- `gemini-3.5-transcribe`: language detection, diarisation, word
  timestamps, custom vocabulary; USD 2.00 per million audio tokens in,
  12.00 text out (about USD 0.005 a minute); live variant for streaming
  [S2][S3][S17].
- `transcription_config`: `language_codes` (BCP-47 hints),
  `custom_vocabulary`, mode `verbatim` or `smart`,
  `timestamp_granularities: ["word"]`, `diarization_mode: "speaker"`
  [S17]. Put brand names and Arabic names in the vocabulary.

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
