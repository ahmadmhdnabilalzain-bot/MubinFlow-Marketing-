# Speech generation (TTS)

Verified: 2026-12-10. Pages: [S37][S38][S3][S2]. Gemini TTS reads a
fixed text aloud. The product's voice route is ElevenLabs
(`audio-models.md`); use this file when a brief names Gemini, when a
test must compare, or when a quick scratch voice-over is enough.

## Models and cost

- `gemini-3.8-flash-tts`: top fidelity, acting, hard pronunciations,
  dialects, long narration. Over 130 languages [S37].
- `gemini-3.8-flash-lite-tts`: cheaper workhorse for volume, read-aloud
  and agent voices. Over 100 languages [S37].
- Both share one request shape, so switching is one parameter [S37].
- Price: text in USD 0.50 per million, audio out USD 9.00 per million
  through 31 December 2026; both double from 1 January 2027 (USD 1.00
  and 18.00). Audio is 25 tokens a second, so a 10 s line costs USD
  0.00225 now and USD 0.0045 from 2027 [S3].
- A 30 s voice-over: about USD 0.007 (AED 0.025) now. Cost is never the
  reason to pick or refuse TTS; the retake count is [judgment].
- Older TTS previews shut down on 18 December 2026 (`audio-models.md`).
- Input is text only; output is audio only [S37].

## The request

- Send the verbatim transcript as `input`. Everything in it is spoken,
  so stage directions typed into the text are read aloud [S37].
- `speech_metadata` per turn: `style` (sustained delivery: whispered,
  warm, out of breath, slow) and, for dialogue, `speaker` [S37].
- Inline tags in angle brackets for single moments: `<short pause>`,
  `<laugh>`, `<sigh>`, `<cough>`, `<breath>`. Do not ask for sound
  effects such as applause; the tags are for human vocal events [S37].
- Voice goes in `generation_config.speech_config`: one voice as a list,
  two speakers as `{"speakers": [...]}` [S37].
- Streaming: `stream: true` returns headerless 24 kHz mono 16-bit PCM
  chunks [S37].

## Output format

- Unary default is a complete WAV (24 kHz, mono, 16-bit, 44-byte
  header). Streaming default is raw `audio/l16` [S37].
- `response_format.mime_type` also takes `audio/mulaw` and `audio/alaw`
  for 8 kHz telephony; `sample_rate` may be 24000, 16000 or 8000 [S37].
- 24 kHz mono is a dialogue-grade source. For a broadcast or cinema mix
  the specialist must still master it: measure loudness and true peak
  of the result (`watch-and-hear.md` says the viewer cannot) [judgment].

## Voices

- 30 prebuilt voices (Zephyr bright, Puck upbeat, Charon informative,
  Kore firm, Sulafat warm, Gacrux mature and others), hundreds more in
  the Extended Voice Library (`GET /v1beta/voices`, filter by language,
  region, accent, gender, pitch, persona, context; 50 a page, 1,000
  at most) [S37].
- Voice design: a persona written in words becomes a stored `voice_...`
  ID; remixing edits a prebuilt or designed voice [S37].
- Voice replication: a 10 to 30 s clean reference clip plus a consent
  clip of the same adult reading a fixed consent sentence. It needs a
  paid project (Tier 1 or higher on TTS). Synthetic or already
  watermarked input is rejected [S38].
- Stored voices: 200 a project, kept 1 year from last use. A stateless
  `voicekey_...` lasts 7 days [S37][S38].
- Two speakers in one request must use prebuilt voices. Mixing designed
  or replicated voices means one request per turn and joining the PCM
  yourself, after stripping each WAV header [S37].

## Arabic and the Gulf

- Listed Arabic: Standard Arabic in Arabic script and in Latin script, and
  Egyptian Arabic, on both models. No Gulf or Khaleeji dialect is listed [S37].
  A Gulf-accented read is therefore a test, not a promise: pass it through the
  attested-usage voice step (`arabic-and-gulf.md`) [judgment].
- Arabic script text needs full diacritics where a name or loan word is
  ambiguous; add the spoken form in the transcript (write the name as
  it should sound) and listen to the take [judgment].
- Write numbers, prices and "AED" out in words in the transcript to
  avoid a wrong reading. The `text_normalization` control that
  `audio-models.md` lists is not on the TTS page read today, so test it
  before relying on it [judgment][unverified].

## Method for a voice-over [judgment]

1. Read the script aloud once yourself; mark breaths and stress.
2. Choose the model: Flash for a client piece, Lite for scratch.
3. Create or pick one voice; keep it for the whole campaign so every
   asset matches. Use `style` only to tweak.
4. Render 10 to 20 s first. Check names, numbers and Arabic.
5. Render the full take; keep the interaction ID and `model` field.
6. Measure loudness and true peak before the mix.
7. Label synthetic voice where the client's rules or the law require
   (`terms-and-rights.md`, `synthid.md`).

## Failure modes

- Style words spoken aloud: they were in `text`, not `style`.
- Header noise (a click) when joining takes: WAV header left in.
- A voice drifts between takes: reuse one stored voice, shorter takes.
- Voice replication refused: input was synthetic, or consent is not the
  required sentence, or the project is not paid [S38].

## Never

Replicate any voice without that person's own consent clip. A client's
voice-over artist is not a source for a voice unless the contract says
so (`terms-and-rights.md`).

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

Re-read 2026-12-14 [S17413]: a unary call returns a complete WAV at
24 kHz mono 16-bit; streaming returns headerless raw PCM; text in,
audio out only.

- A fixed script read aloud, a few seconds: TTS unary, WAV.
- A live read as it is made: `stream: true`, and add the container
  yourself, since chunks carry no header.
- A client voice: voice replication needs reference and consent
  audio; see [terms and rights](terms-and-rights.md).
- Not suited: Arabic ad reads that need a Gulf accent; measure it
  with the check in [Arabic and Gulf](arabic-and-gulf.md).
