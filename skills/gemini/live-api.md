# Live API

Verified: 2026-12-10. Pages: [S31][S32][S33][S34][S35][S36][S3][S7].
The Live API is Google's real-time voice and vision route: one open
WebSocket, audio streamed both ways. The product does not call it today
(`adapters-today.md`). Read this before planning a voice agent, a live
translator or live captions, and before choosing it over TTS.

## When Live is the right route

- Use Live for open conversation: a voice agent, a shop assistant, live
  translation, live captions [S31].
- Use TTS (`speech-generation.md`) for a fixed script: a voice-over, a
  read-aloud, a podcast. TTS recites the exact text; Live answers in its
  own words [S37].
- Use ElevenLabs for the product's voice work unless a brief names
  Gemini (`audio-models.md`).
- Never use Live to produce a finished ad track: its output is 24 kHz
  speech meant for conversation, and a take cannot be re-run
  deterministically [S31][judgment].

## Models

- `gemini-4-live`: the current model. Text, image, audio and video in;
  text and audio out. Input limit 131,072 tokens, output 65,536 [S36].
- Thinking on `gemini-4-live`: omit `thinking_level` or send `MINIMAL`
  for fast replies; `LOW`, `MEDIUM`, `HIGH` add background reasoning and
  need `NON_BLOCKING` tools. `XHIGH` and `thinkingBudget` are refused
  [S32][S36].
- `gemini-4-live-translate`: speech-to-speech translation, 70+ languages
  [S3][S31].
- Earlier: `gemini-3.8-live`, `gemini-3.8-live-extended-thinking`,
  `gemini-3.1-flash-live-preview`, `gemini-2.5-flash-native-audio`
  [S32]. Do not start new work on them.
- Not supported on `gemini-4-live`: context caching, Batch, flex,
  priority, structured output, code execution, URL context [S36].
- Voices: over 2,000 preset voices; custom voice replication needs a
  Tier 3 project; designed voices are refused [S32][S36].

## Audio and video in and out

- In: raw 16-bit PCM, 16 kHz, little-endian, mime
  `audio/pcm;rate=16000`. Other rates are resampled; 8 kHz telephony
  gets a tuned voice-activity detector [S31][S34].
- Out: raw 16-bit PCM at 24 kHz [S31].
- Video goes in as single JPEG or PNG frames, at most 1 a second [S32].
- Send chunks of 20 to 40 ms; never buffer a second [S34].
- When the user speaks over the model the server sends
  `interrupted: true`; drop the playback buffer at once [S34].

## Session limits (the traps)

- Without compression an audio-only session ends at 15 minutes and an
  audio-plus-video session at 2 minutes [S33].
- One WebSocket lasts about 10 minutes; the server sends `GoAway` with
  `timeLeft` first [S33].
- 120 seconds with no client input closes the socket with code 1008,
  with no warning. Ping frames do not count [S33].
- Fixes: `contextWindowCompression` for length; `sessionResumption` for
  the 10-minute reset (a handle is valid 2 hours); close cleanly when
  the user mutes; never pre-open idle sessions [S33].
- Live Translate runs up to 60 minutes with server-side refresh [S33].
- Audio costs about 25 tokens a second on Live, so a long session
  fills the window fast [S34]. The pages do not say whether earlier
  turns are billed again each turn; read `usageMetadata` on the first
  real session and record it [unverified].

## Keys in the browser

A browser or app must not hold the real key. Your server asks Google for
an ephemeral token; by default a client has 1 minute to open a session
and 30 minutes to send. It works only with Live; lock it to a fixed
setup so the system prompt stays on the server [S35].

## Turn-taking settings

- `silence_duration_ms`: 500 to 800 ms balances latency and context;
  200 ms or less chops one sentence into fragments [S32].
- `prefix_padding_ms`: above 0, or first syllables clip [S32].
- With client-side detection, never end a turn on less than 500 ms of
  silence [S32].
- Hybrid mode: keep server detection on, and send `audio_stream_end`
  when your own detector hears the end of speech [S32].
- Proactive audio is always on in `gemini-4-live`: the model may stay
  silent when the speech is not for it. Proactive video is opt-in and
  raises token use with frame rate [S32].
- Affective dialogue is removed on current models [S32].

## Arabic and Gulf use

- Arabic (`ar`) is on the supported list of 99 languages; the overview page says
  70 [S31][S32]. Neither page names Gulf dialects: pass voices through the
  attested-usage voice step before any client sees one (`arabic-and-gulf.md`)
  [judgment].
- Set `language_code` (BCP-47) or the voice defaults to `en-US`
  conditioning, which can override an accent in the prompt [S32].
- Put brand names and Arabic names in `custom_vocabulary` for input
  transcription: up to 1,000 terms, best at 100 or fewer [S32].
- Telephone agents: send 8 kHz audio; the detector is tuned for it and
  for short replies like "yes" and "no" [S34].

## Cost

- `gemini-4-live`, paid tier: text USD 0.75 in, 4.50 out per million;
  audio USD 3.00 in (about USD 0.005 a minute), 12.00 out (USD 0.018 a
  minute); image or video USD 1.00 in [S3]. Thinking tokens count as
  output. Search grounding: 5,000 free a month, then USD 14 per 1,000
  [S3].
- A 10-minute call with 5 minutes of caller audio and 5 of reply:
  about USD 0.11 (AED 0.41), before grounding and before any re-billing
  of context [S3][judgment, arithmetic].
- Limit: Tier 1 250,000 tokens a minute; Tier 2 600,000; Tier 3
  15,000,000; free 65,000 [S7]. No daily request limit is set.
- Free tier input may be used to improve Google's products
  (`terms-and-rights.md`) [S3].

## Failure modes

1. Session dies at 2 minutes: video was on and compression off.
2. Silent 1008 close: idle 120 s, often a pre-warmed connection.
3. Robot talks over the user: playback buffer not dropped on
   `interrupted`.
4. Turn never "ends" with thinking on: read
   `server_content.interaction_status`, not only `turnComplete` [S32].
5. A key found in page source: use ephemeral tokens [S35].

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

Re-read 2026-12-14 [S17415][S17421]: a client silent for 120
seconds closes the socket with code 1008 and no warning.

- A spoken shop assistant: Live, with compression and resumption on.
- A finished ad voice-over: not Live; use TTS or ElevenLabs.
- A kiosk idle for long periods: do not hold a session open; open one
  per visitor.
- Not suited: a client who needs repeatable takes; Live cannot
  re-run one deterministically.
