# Models and limits

Verified: 2026-12-10

Read this before naming a model. Every model id below was read on the
models page [S1] and the speech reference [S2].

## Speech models

- `eleven_v4`: the flagship. Most emotive and accurate, 90+ languages
  including Arabic, audio tags, no SSML, no Style or Speed slider [S1]
  [S10]. List price USD 0.08 per 1,000 characters [S11].
- `eleven_v4_turbo`: the real-time variant of v4, median latency about
  100 ms before application and network time, USD 0.04 per 1,000
  characters [S1][S11]. Its request limit is on no page I could read
  (the characters table omits it): treat as unknown and measure [S1].
- `eleven_v3`: previous generation, 70+ languages, 5,000 characters a
  request, audio tags, text to dialogue default [S1][S15].
- `eleven_v3_conversational`: real-time v3, about 165 ms [S1].
- `eleven_multilingual_v2`: 29 languages, 10,000 characters, the most
  stable on long reads, lists Arabic with a UAE variant [S1]. It is
  the API default when `model_id` is left out [S2]. `language_code` is
  not supported on it [S2].
- `eleven_flash_v2_5`: 32 languages, 40,000 characters, about 100 ms,
  text normalisation off by default [S1]. `eleven_flash_v2`: English
  only, 30,000 characters [S1].
- Deprecated: `eleven_turbo_v2_5` and `eleven_turbo_v2`. The page
  says use the Flash models instead [S1].

## Other audio models

- Music: `music_v2_5` (newest), `music_v2`. `music_v1` is the API
  default and is removed on 2027-01-31 [S1][S4][S5].
- Sound effects: `eleven_text_to_sound_v3`. `eleven_text_to_sound_v2`
  is the API default and is removed on 2027-03-01 [S1][S6][S7].
- Voice changer: `eleven_voice_changer_v2`; the v1 models
  `eleven_multilingual_sts_v2` and `eleven_english_sts_v2` are
  deprecated with no removal date yet [S1].
- Speech to text: `scribe_v3` (batch), `scribe_v3_live` (real time);
  `scribe_v2` stays available [S1]. Detail in
  [transcription-and-alignment.md](transcription-and-alignment.md).

## Defaults that bite

A request that leaves `model_id` out gets an old model. Speech gets
`eleven_multilingual_v2`, dialogue `eleven_v3`, music `music_v1`,
sound `eleven_text_to_sound_v2` [S2][S15][S5][S7]. The pages tell
callers to name the model [S1]. Rule: every request names its model.

## Where the pages disagree

- Character limit of `eleven_v4`: the models table says 100,000
  (about 100 minutes) and a changelog entry of 2026-11-23 is titled
  "100,000 characters per Eleven v4 request"; the pricing FAQ still says
  10,000, probably out of date [S1][S27][S11]. Plan to 10,000 anyway:
  re-takes are cheaper and the product's adapter refuses more.
- Music length: the compose reference accepts 3,000 to 600,000 ms; the
  music overview and the pricing page say a 5 minute maximum [S5][S4]
  [S11]. Plan to 300 seconds.
- Sound effect length: the API reference says 0.5 to 30 seconds; the
  overview says 0.1 to 30 [S7][S6]. Plan to 0.5 to 30.
- Latency figures differ by page (Flash about 75 ms on pricing, about
  100 ms on models) [S11][S1]. Latency matters only for live agents;
  batch marketing audio ignores it.

## What changed recently [S27]

- 2026-09-28: Eleven v4 and v4 Turbo released.
- 2026-10-12: audio effects added to speech and dialogue.
- 2026-10-26: Clone Strength for v4 voices.
- 2026-11-02: SFX v3 for every workspace; professional clones on v4.
- 2026-11-09: Scribe v3 and Scribe v3 Live.
- 2026-11-17: speech to text prices lowered (USD 0.20 and 0.22 an hour).
- 2026-11-23: 100,000 characters per v4 request.
The v4 page says the model keeps evolving and its behaviour may shift;
re-test a use case now and then [S10].

## Choosing a model (rules)

The platform's own guide picks `eleven_v4` for quality and content
creation and `eleven_v4_turbo` for low latency [S28]. For marketing:

1. Finished marketing voice-over, any language it covers: `eleven_v4`.
   Re-test when a voice sounded better on v3, because v4 clones sound
   different from their v3 versions [S10].
2. Very long single read: split it on `eleven_v4` (10,000 characters a
   request). The adapter does not offer `eleven_multilingual_v2`, which
   cannot name a language [S2].
3. Two or more speakers in one file: dialogue endpoint, see
   [dialogue.md](dialogue.md).
4. Live phone or agent audio: `eleven_v4_turbo` or Flash; not a service
   we sell.
5. The adapter offers no Flash model; a number-heavy line goes on
   `eleven_v4` with the numbers written as words [S1][S8].

## Regions

The reference lists five servers: default, US, and EU, India and
Singapore residency hosts [S2]. Residency is a client decision about
where audio and text are processed; the pages do not say which plans
may use the residency hosts. The client chooses; ask before choosing one.
