# Make the sound-pass

Read first, for any film. It runs the other playbooks in order.

**Trigger:** a `rough-cut` is signed (the picture is locked) and the
`generation-plan` assets of kind `voice`, `effects` and `music` are
accepted.
**Inputs:** `rough-cut` (shots, structure, `lengthSeconds`, `rhythm`,
`timelineRef`, `draftRef`); `generation-plan` (the audio assets, their
models, seeds and `accept` rows); `creative-brief`; `brand-guidelines`;
`arabic-brand-sheet` where the film speaks Arabic.
**Output:** a `sound-pass` ([template](../templates/sound-pass.md)).

## Steps

1. Read the rough cut whole: structure, the first two seconds, the
   beats, the end, the length. Done when you can say in one line where
   the sound must do work (the hook, the turn, the end).
2. Make the muted version of the plan: list what the sound carries
   (claims, numbers, names, the call to action). Done when each has a
   visible carrier or is sent back to the film editor
   ([sound off and silence](sound-off-and-silence.md)).
3. List every audio asset and its right: voice, effects, music. Done
   when each has a rights row
   ([rights](../frameworks/sound-rights-and-consent.md)).
4. Settle the voice: confirm the cast and the take per line
   ([cast](cast-a-brand-voice.md), [direct a take](direct-a-voice-take.md),
   [Arabic](spoken-arabic.md)). Done when each line has one accepted
   take, measured in seconds.
5. Fit the speech to the cut: place each line; list any line that
   overruns its slot. Done when no line overruns by more than 4 per
   cent, or the cut or the script is queried.
6. Settle the music and the grid ([music](music-for-the-piece.md),
   [grid](work-to-the-beat-grid.md)). Done when tempo, first beat and
   the cut frames on beats are written.
7. Spot and place effects ([effects](effects-to-picture.md)). Done when
   each effect has a frame, a layer and a level, and accents are 3 s
   apart or more.
8. Mix and measure the export ([mix](mix-the-piece.md)). Done when
   loudness and true peak are in the platform's target and the voice
   gap in speech is 12 dB or more.
9. Check on the phone's terms
   ([phone playback](../frameworks/phone-playback.md)) and write what
   was not heard ([final listen](final-listen.md)).
10. Name and reference the stems ([stems](stems-and-hand-off.md));
    run the [pre-hand-off check](../checklists/pre-handoff.md); hand to
    the `film-editor`.

## Decision points

- A line overruns its slot by more than 4 per cent: ask the copywriter
  for a shorter line or the editor for 3 to 6 frames; do not push speed.
- Music cannot sit on the grid without moving a cut by more than 3
  frames: ask the editor or take another track.
- A needed asset is missing or fails its `accept` rows: report to the
  `generation-specialist` with the fault name; ask for no paid request
  yourself.
- A voice or music item has no right on record: stop; ask the Director.
- The picture has a gap sound would paper over (a bad join): say so to
  the editor; do not hide it with a riser.
- The picture changes after hand-over: take the new `rough-cut`, list
  every shot whose in or out moved, and re-place only the lines,
  effects and music marks inside them. Re-fit the music tail, re-run
  the grid, re-measure the export. Stems and document go to a new
  version; the old one stays on file.

## Quality gate

The pre-hand-off check passes; the measured numbers are in the
document; no "heard" claim is made; the read-back
(`packages/audio-check`) is named.

## Failure modes

- Starting the mix before the voice is accepted: levels move, you remix.
- Letting music set the cut after the lock.
- Reporting "sounds good": say measured, or not heard.

**Effort:** a 15 to 30 s film, about 2 to 3 hours of work plus the
asset remakes the plan allows.
