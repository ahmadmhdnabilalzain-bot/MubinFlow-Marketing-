---
name: elevenlabs
description: >-
  Shared knowledge pack on the ElevenLabs platform at expert level:
  speech models (Eleven v4, v4 Turbo and the older ones), the speech,
  dialogue, music, sound-effect, voice-isolation, voice-changer and
  transcription endpoints, every parameter with range and default,
  limits, prices, quotas, errors and recovery, prompting and audio
  tags, Arabic and Gulf delivery, pronunciation, voice choice and
  cloning, terms on training, ownership and commercial use, how the
  product's adapter calls it today and what it lacks, and how to judge
  the audio. Load before choosing, briefing, calling or reviewing any
  ElevenLabs audio.
---

# ElevenLabs

## What this pack is for

The sound designer, the generation specialist and the copywriter use
it. It holds what an expert in this platform knows: what each model
and endpoint takes, what it costs, how it fails, how to get the best
audio from it, and how to tell a good result from a cheap one.

The documentation changes weekly. Every figure here carries a source
tag and a check date. Before a paid run, re-read the page behind any
figure the run depends on (`sources.md` lists each page's address);
when a page and this pack disagree, the page wins and the pack's
file is reported as stale.

No key, relay address or client fact is written in this pack. The
platform is called only through the product's adapter
(`adapter-and-gaps.md`); this pack never authorises a paid call by
itself. Paid, public or sent-to-people audio waits for the client's
release (the client releases: release level, LEDGER 4a).

## How to use it

1. Pick the job in the router below and read that file first.
2. For any call, read `models-and-limits.md` and
   `pricing-and-quotas.md` before naming a model or a length.
3. For Arabic or a Gulf audience, read `arabic-and-gulf.md` before
   writing a single script line.
4. Judge every result with `judging-output.md` before it goes on.

## Operating principles

1. Name the model in every request. Defaults on the pages are
   deprecated or old; an unnamed model is a defect.
2. Price the call before making it: characters for speech, minutes
   for music and sound; a retry costs the same again.
3. A clip is judged by automated listening: `packages/audio-check`
   (length, loudness, silence, clipping), a captions read-back for
   transcript match, and the reader panel on the transcript.
4. Write for the voice: short sentences, spelled-out numbers,
   markers for pauses; fix the script before touching settings.
5. Change one setting at a time and keep the seed and the text
   fixed when comparing takes.
6. Cloning a real person's voice needs that person's recorded
   consent; the product never clones a voice without it.
7. Arabic is a language with many spoken forms: say which form the audience
   speaks, check the voice on the exact lines (free previews, transcript), and
   let the gulf-reader's
   attested-usage voice step (`../gulf-reader/frameworks/attested-usage.md`)
   approve before release.
8. Report what the platform does not say as unknown and name what
   to measure, never as a fact.
9. One voice track per piece (ledger 4df): record or generate the
   voice once; every platform gets that track at its size and length;
   only a language version is a second track.

## Router

- [Models and limits](models-and-limits.md): read when choosing a
  model, or when a limit, language or deprecation matters.
- [The speech request](speech-request.md): read when calling or
  planning text to speech: parameters, formats, streaming, stitching.
- [Voice settings](voice-settings.md): read when a take is too flat,
  too wild, too fast or drifts between clips.
- [Prompting and audio tags](prompting-and-audio-tags.md): read when
  writing or editing a script for a speech model.
- [Normalisation and pronunciation](normalisation-and-pronunciation.md):
  read when numbers, brand names or abbreviations are said wrongly.
- [Dialogue](dialogue.md): read when two or more voices speak in one
  piece.
- [Voices](voices.md): read when choosing, designing or cloning a
  voice, or checking what a voice may be used for.
- [Arabic and Gulf delivery](arabic-and-gulf.md): read for any Arabic
  line, or an English line for a Gulf audience.
- [Music: the API](music-api.md): read when composing or planning a
  music call, plan or edit.
- [Music: craft](music-craft.md): read when writing a music brief or
  judging a track.
- [Sound effects](sound-effects.md): read when making or judging an
  effect, a loop or an ambience.
- [Isolation, voice changer and effects](audio-isolation-and-effects.md):
  read when cleaning audio, changing a voice or adding room.
- [Voice job router](voice-job-router.md): read when a recording is
  given and you must choose isolation, voice changer or dubbing.
- [Transcription and alignment](transcription-and-alignment.md): read
  when captions, a transcript or timings are needed.
- [Dubbing](dubbing.md): read when a finished piece must exist in other
  languages with the same voices.
- [Voice design and remix](voice-design.md): read when a voice must be
  made from a description or an existing voice altered.
- [Studio, projects and agents](studio-and-agents.md): read when a brief
  mentions long projects, phone assistants or live voice.
- [Pricing and quotas](pricing-and-quotas.md): read before any spend,
  or when a quota, concurrency or rate limit bites.
- [Errors and recovery](errors-and-recovery.md): read when a call
  fails, returns silence, or returns the wrong thing.
- [Terms and rights](terms-and-rights.md): read when training,
  ownership, commercial use, consent or a disclosure is in question.
- [The product's adapter](adapter-and-gaps.md): read when planning a
  call through the product, or when something it cannot do is needed.
- [Judging the output](judging-output.md): read after every result,
  and when a client rejects a take.
- [Recipes by piece](recipes.md): read when the brief names a kind of
  piece: voice-over, ad read, phone prompt, jingle, ambience.
- [Worked examples](worked-examples.md): read when a finished
  specification for a fixture client is needed as a model.
- [Sources](sources.md): read when a figure must be re-checked or
  cited.
