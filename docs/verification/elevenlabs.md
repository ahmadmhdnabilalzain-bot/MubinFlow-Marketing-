# Verification note: elevenlabs

A neutral record of what was built and checked. Pack version: 2026-12-10.

## What was built

A shared knowledge pack `skills/elevenlabs/`: a router (`SKILL.md`),
23 topic files and `sources.md` (48 sources, retrieved 2026-12-10, 29
primary and 1 practitioner or vendor marketing page). Exam questions in
`evals/elevenlabs/questions.md` and `questions-2.md` (46 questions). The
pack's entry is in `org/packs.json`.

## Coverage map

- Models, ids, limits, deprecations, regions, recent changes:
  `models-and-limits.md`.
- Speech endpoint, parameters, formats, stitching, streaming:
  `speech-request.md`.
- Voice settings and tuning: `voice-settings.md`.
- Prompting, audio tags, pauses, pace: `prompting-and-audio-tags.md`.
- Normalisation, pronunciation, dictionaries:
  `normalisation-and-pronunciation.md`.
- Dialogue: `dialogue.md`.
- Voices, cloning, consent: `voices.md`.
- Arabic and Gulf delivery: `arabic-and-gulf.md`.
- Music API and craft: `music-api.md`, `music-craft.md`.
- Sound effects: `sound-effects.md`.
- Isolation, voice changer, audio effects, dubbing:
  `audio-isolation-and-effects.md`.
- Transcription, alignment, timestamps:
  `transcription-and-alignment.md`.
- Prices, plans, quotas, concurrency: `pricing-and-quotas.md`.
- Errors and recovery: `errors-and-recovery.md`.
- Terms on training, ownership, commercial use, consent, disclosure:
  `terms-and-rights.md`.
- The product's adapter and what it lacks: `adapter-and-gaps.md`.
- Judging output and recipes by piece: `judging-output.md`,
  `recipes.md`, `worked-examples.md`.

## Method

Pages were read in full on the ElevenLabs documentation and website on
2026-12-10, through a page reader and a documentation provider. No paid
call was made and no key was used. The adapter files in
`packages/media-gen` (voice, music, sound, common, models, prices) were
read and described.

## Where pages disagree

The pack states each disagreement and the value it plans to: the
character limit of Eleven v4, the maximum music length, the minimum
sound effect length, and latency figures.

## What remains

- Not read: the list of stem variations, rule-count limits of
  pronunciation dictionaries, the create-voice-from-preview call, Arabic
  handling in Scribe, and the Studio and agents endpoints beyond their
  index (covered only to the depth of what the product would use).
- No audio was generated, so Arabic and Gulf quality, the effect of
  `speed` or `style` on v4, rounding of part minutes, the v4 Turbo
  request limit and the v4 concurrency limit are named as things to
  measure.
- The dirham conversion figure is marked as unverified.
- Role packs do not yet link to this pack; the holders named in the
  brief (sound designer, generation specialist, copywriter) need a link
  to `../elevenlabs/SKILL.md` in their packs, which this unit did not
  touch.

## Checks

`node tools/validate-pack.mjs skills/elevenlabs` and
`node tools/check-lines.mjs` are run at the end of the unit; results are
in the report.

## Second pass

Added `dubbing.md`, `voice-design.md`, `studio-and-agents.md`, the
pronunciation dictionary API, the music endpoints beyond compose, and
the full voice changer controls.
