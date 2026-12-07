# Tools

Verified: 2026-12-07

Read when driving ElevenLabs or the agency's edit suite and sound
engine. This role never makes a paid request itself: paid generation is
the `generation-specialist`'s signed plan, run by the host. Write the
brief; read the result.

## ElevenLabs speech (text to speech)

- Use: the voice of a film. Models: `eleven_v4`, `eleven_v3`,
  `eleven_multilingual_v2`, `eleven_flash_v2_5`. [S1]
- Settings that matter: stability, similarity, style, speed (0.7 to
  1.2), seed, `language_code` (not on multilingual v2), previous and
  next text or request ids (up to 3), normalisation `auto`, `on` or
  `off`. [S3][S4][S5]
- Limits: characters per request by model, in
  [models](frameworks/speech-models-and-settings.md); output MP3 or
  PCM; higher bit rates and 44.1 kHz PCM need higher plans. [S2][S4]
- What the API lets a program do: choose a voice, send text, a seed and
  settings, get audio back; list voices and models; pronunciation
  dictionaries up to 3 a request. [S4]
- Pitfalls: v3 and v4 take no SSML breaks; tags can be spoken or heard
  as effects; a default voice of the provider ends 2026-12-31; library
  voices can leave. [S3][S12]
- The repository's adapter (`packages/media-gen`) offers `eleven_v4`
  and refuses a Gulf voice form, because the pages name none. Its price
  is per character from the pricing page; where it and this pack differ,
  its refusal wins.

## ElevenLabs sound effects

- Use: spot effects, ambience and loops. Model `eleven_text_to_sound_v3`;
  the default v2 ends 2027-03-01, so always set the model. [S1][S6]
- Settings: duration 0.5 to 30 s (the overview page
  says 0.1), `loop`, prompt influence (default
  0.3). [S6][S7]
- Pitfalls: counts are not obeyed; prompts with music or voice bring
  them in; high-frequency clipping was a v2 weakness. [S6][S1]

## ElevenLabs music

- Use: a bed or a track. Models `music_v2_5`, `music_v2`; the API
  default `music_v1` ends 2027-01-31, so always set the model. [S1][S9]
- Settings: a prompt up to 4,100 characters, or a composition plan with
  section durations (enforced on v2 and v2.5); length 3 s to 5 min on
  the product page, 3,000 to 600,000 ms on the API page;
  `force_instrumental`; seed; audio reference (paid, about 30 s).
  [S8][S9]
- Pitfalls: the plan's media rights and eligibility; no film, TV or
  radio on most plans; attribution on the free plan. [S10] The
  repository's adapter prices music per minute and states a 5-minute
  limit, and it must send a current model id (see report).

## The sound engine (`packages/studio/src/sound`)

- Seven cues made in code (whoosh, hit, tick, pop, riser, sub swell,
  click) with a seed; placement from events; a beat grid and a beat
  finder; a mix plan with duck, low cut, fades, limiter and two
  loudness passes. [research note `docs/research/s3-sound.md`]
- Limits: no cue or mix has been heard by a person; the finder was
  tested on click tracks; ducking is a gain curve, not a side-chain;
  FFmpeg 6.1 is assumed.

## The edit suite (`packages/edit`)

- A timeline with audio tracks: each item has a source, `in`, `out`,
  `at`, `gainDb` (minus 60 to plus 12), `fadeIn`, `fadeOut`; picture
  clips have audio gain, fades and mute; speed changes use a tempo
  filter. The mix is an equal sum of legs with no normalisation, and the
  studio then sets the film's loudness.
- Audio analysis: envelope, a clap onset, an offset between two
  recordings (with a confidence), and a beat grid from a file (bpm,
  first beat, beats, confidence).
- Pitfall: the suite's own mix claims no loudness target; measure the
  export.

## What to run to check

- A BS.1770 meter on the export (integrated, short-term, true peak).
- Speech to text on the mix against the script (the ElevenLabs Scribe
  models list 90+ languages). [S1]
- The mono fold: `M = (L + R) / 2`.
