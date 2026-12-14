# Sound method: why sound works, and the route to it

Verified: 2026-12-11

Use before any generated film, voice, music bed or effect is planned.
This is the method; the files that follow carry the detail:
[beats and timing](sound-method-beats-and-timing.md),
[loudness](sound-method-loudness.md),
[Arabic voice](sound-method-arabic-voice.md). It does not replace the
sound-designer's playbooks (`../../sound-designer/SKILL.md`), which own
the mix and the final listen; it says how the generation plan sets the
sound up so those playbooks have good material.

Sources: the Higgsfield audio catalogue notes
(`docs/benchmarks/higgsfield/audio-models.md`, read 2026-12-10), the
sample study (`docs/benchmarks/higgsfield-samples.md`, 2026-12-10), the
film prompt guide ([film prompts](film-prompt-anatomy.md), [S7][S8][S23])
and the ElevenLabs pack (`../../elevenlabs/SKILL.md`, 2026-12-10).
Where a fact is ours it is marked [judgment]; where nobody states it,
"not found".

## What the samples say about sound (and what they cannot)

- 83 sample entries carry a sound line. Of them 18 name music, 3 name
  speech, 4 are silent or without a track. The rest name ambience and
  effects only. [counted 2026-12-11 from `samples-*.md`]
- Clips whose prompt named the sound scored 5.6 on sound; clips whose
  prompt did not scored 3.4 (65 clips against 18) [S89]. Clips with
  sound scored 5.7 overall against 5.3 without. Naming the sound is the
  one clear lever in the sample data.
- The anchor film's prompt did not name sound; its track still scored 6
  and the reviewer matched it to the picture (impacts, hydraulics,
  glass, a roar, a score). Dense and loud: AAC, peak 0 dB, mean about
  minus 14.8 dB [anchor file].
- The viewer describes sound from the clip; it is a description by a
  model, not a listening test. No sample records a sound fault, no
  sample is in Arabic, and no sample shows lip-sync quality. So every
  claim below about speech faults rests on the platform guides and our
  own tests, not on a sample [not found in samples].

## The five layers, applied to sound

A sound fault is traced to the layer that caused it, in this order. Fix
the first layer that is wrong; do not reword the layer below.

1. **Intent.** What the sound must do for the piece: carry the message
   with no picture (radio), add to a muted-first film, or only give
   weight. A film that works muted needs sound that adds, never
   explains a gap [judgment; sound-designer principle 3]. Decide this
   in the brief. Done when one sentence states the job of the sound.
2. **Beats.** Where sound changes: the hook, the reveal, the line, the
   end. Sound beats are fewer than picture beats; one accent per three
   seconds at most [sound-designer principle 5]. Done when each beat
   has a time and an owner (see beats file).
3. **Spec.** The route and the settings: native audio in the video
   model, or a separate pass; model, voice, seed, length, format. Done
   when the plan names the model, the audio switch and the file the
   sound arrives in.
4. **Grammar.** How the sound is written down: the prompt's sound
   sentence, the script as spoken, the marks the model reads. Done when
   a stranger could say what is heard at each second from the words.
5. **Dialect.** Language, register and accent of any speech or song:
   Gulf or standard Arabic, English with a Gulf listener. Done when the
   read-back and the reader panel have passed the line (Arabic voice
   file).

Typical fault by layer: a pretty track that says nothing (intent); music
that swells over the price (beats); a voice at the wrong length because
the model was left to choose (spec); digits read in English or a sound
the prompt never named (grammar); a Levantine read of a Gulf line
(dialect).

## Route choice: native, separate, or both

Native sound is the video model's own track made in the same pass.
Separate sound is a voice, bed or effect made apart and laid in the
edit. The decision follows the job, not the model's menu.

| Job | Route | Why |
|---|---|---|
| Ambience, impacts, foley on a shot | Native | Matches the picture |
| One spoken line, short, English | Native, test first | Sync is free |
| A brand voice-over, any length | Separate | Control of words, voice |
| Arabic speech, any length | Separate | Pronunciation and review |
| Music under a film | Separate | Length, tempo, rights, loudness |
| A film to be dubbed later | Native off, separate | Clean stems |
| A cut that must hit a beat grid | Separate music | Native is not exact |

- Separate is the default for anything a client will hold us to: a
  price, a name, a promise, an Arabic line. Native speech is fine for a
  throwaway social test and never for a claim [judgment].
- When a separate bed will be laid, switch the model's audio off in the
  field; do not write "no sound" in the prompt [S23]. Mixing a native
  bed under a laid one doubles the music and hides the voice.
- Both is allowed for a throwaway test only: native effects and
  ambience kept, music and voice laid. For a film a client will hold
  us to, use the one rule below.
- One rule for a film: the model's audio is off in the field. Each
  shot prompt still names its sound in one line (what is heard, and
  when), because named sound scored higher (5.6 on sound against 3.4,
  65 clips against 18, S89, read 2026-12-11), and ends with "no music,
  no speech" as an exclusion. The model's track is not used. The bed,
  effects and voice are laid by the sound designer in finishing,
  from the sound beats. Native audio on is a test, marked as one.
- Which Higgsfield models carry native sound, by the catalogue as read
  2026-12-10: Seedance 2.5 on by default; Cinema Studio 4.0 on by
  default (3.0 and 3.5 off by default); Kling 3.0 on or off; Happy Wan
  on; Wan family speech and effects; Veo and Gemini Omni named for
  ultra-real sound and speech in short clips. Re-read the model page the
  day you plan: defaults move.
- References: Seedance 2.5 takes up to 10 audio references, Cinema
  Studio 4.0 up to 10, Happy Wan up to 10 (2 to 45 s each); Seedance 2.0
  up to 3. Use an audio reference to pin a voice or a tempo, with its
  role named in the prompt ([reference roles](reference-roles.md)).

## The method in eight steps

1. State the job of the sound in one sentence (intent).
2. List the sound beats against the picture beats; mark the silences.
3. Choose the route for each layer (voice, music, effects) from the
   table; write it in the generation plan.
4. Write the script as spoken, then the prompt's sound sentence, then
   the exclusions.
5. Make a 5 to 10 s proof of the hardest layer first: the voice on its
   hardest line, or the effect on its hardest sync.
6. Measure the proof: duration to 0.01 s, loudness, peak, transcript
   against the script. Anything not measurable is marked `not heard`.
7. Make the rest; lay it to the beat grid; hand the stems to the
   sound-designer for the mix.
8. Log model, voice, seed, settings, price and request id of every
   generated sound, so a remake is one change, not a new film.

## Two beds: the setting that stops it

Read 2026-12-11 from `docs/benchmarks/makers/video-kling.md` and
`docs/benchmarks/higgsfield/video-cinema-and-kling.md`.

- Seedance: `generate_audio` false. Kling 3.0 and O3: `sound` "off" (a
  string; it also lowers credits). Kling 4.0: the `audio` field takes
  `native` or `original` (a source clip's own sound); an off value:
  not found, so mute its track in the edit when a bed is laid.
- A prompt line such as "no dialogue, no music" is weaker than a
  field. Listen to the delivery clip with the bed muted; a second clip
  needs a named cause.

## When the standard move is wrong

- A film with no speech and a brand that owns a sonic logo: no
  generated bed; the logo and licensed or composed music are cleared
  and laid [sound-designer: brand sound system].
- A piece that will run in a venue, on radio or on a broadcaster: take
  the written spec of the destination before any bed is made.
- A clip under about 6 s: native sound is usually enough; a separate
  mix costs more than it adds [judgment].
- A client asks for a trending track: it is a licensing question first
  (`../../sound-designer/playbooks/trending-sound-request.md`).

## First checks when a sound is bad

1. Is the audio field on for the right route, and only one bed?
2. Was the sound named in the prompt, and in the right shot?
3. Is the take the length the slot needs (measured, not counted)?
4. Is the level hot because the model's track peaks at 0 dB (loudness
   file)?
5. Is the language field set, and the script already spoken?
6. Only then: change model or voice, one change at a time.

## Failure modes

- Planning sound after the picture is locked with no slot for it:
  voice lines overrun and force a recut. Plan the slots at the shot
  list.
- Trusting the viewer's sound description as a listen.
- Reusing a clip's native speech for a later language: it cannot be
  separated cleanly unless stems were planned (use stem separation, see
  [Arabic voice](sound-method-arabic-voice.md)).
- Naming music in a prompt by artist or song: forbidden by the music
  terms (`../../elevenlabs/music-craft.md`).

## Choosing

Pick the sound route by the brief, before the picture is generated:

- Ambient sound or a short effect under a clip: the model's native
  track, checked for loudness (`sound-method-loudness.md`).
- Speech that must be exact (a price, a name, Arabic): a separate
  voice, timed to the picture, never native.
- A music bed: separate, licensed or generated with its terms read;
  native music cannot be levelled apart.
- Both native and separate: allowed only with the two-beds setting
  that stops the native one.
- Near alternative: fix everything in the final edit. Right for
  level; wrong for sync, since native sync is set at generation.

## Decision rule

If a line must be heard correctly, it is a separate voice with a
transcript check. If the sound is atmosphere, native is enough.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- ElevenLabs text to speech limits per request: eleven_v4 100,000 characters,
  flash_v2_5 40,000, flash_v2 30,000, multilingual_v2 10,000, eleven_v3 5,000;
  v4 lists 90+ languages, multilingual_v2 lists ar; the turbo ids are the
  older, slower twins of flash [S16407].
