# Playbook: premix the dialogue and fit the music

Verified: 2026-12-14. Topics T37, T38. Methods are ideas, not
standards (4gx).

Trigger: a cut with spoken lines and a music bed is ready for
picture lock, and the sound designer has not yet started.

## Brief to hand-in

Brief gives: the locked or near-locked cut, the dialogue tracks, the
music file or stems with its tempo and licence, the length, the
delivery loudness. Hand-in gives: a premixed dialogue track, a fitted
music track, a cut note listing every filter and setting, and the
unprocessed tracks beside them.

## Steps

1. Run the [dialogue premix](dialogue-premix.md): joins, rumble, hum,
   noise, clicks, level. Write each setting down.
2. Run [music fitting](music-fitting.md): bars first, then loop, then
   a small tempo change; write the arithmetic in the note.
3. Duck the bed 10 dB or more under speech as a start [judgment];
   follow `video-editing/mixing-and-loudness.md` for the targets.
4. Listen on phone speakers and on headphones; Arabic voices on a phone
   speaker lose the low end, so check the voice stays clear.
5. Measure the delivery file's loudness (`ffmpeg` pack,
   `audio-loudness.md`) and write the value in the note.
6. Hand over the tracks and the note. Rights: the music's licence
   scope is checked against the film's use (see
   [rights scope](../../checklists/rights-scope-check.md)).

## Quality gate

- No audible change of noise floor at any join.
- The music ends on a bar line or a clean fade.
- Loudness is inside the brief's number and measured on the file.
- The note lists each filter, its value and the file it ran on.
- The licence scope covers the platform and length.

## Worked example (invented firm: Noor Dental, Sharjah)

A 30 s film, Arabic voice, a 32 s track at 120 BPM. The note: track is
16 bars; fitted by dropping bars 9 and 10 (4 s), giving 28 s plus a
2 s tail; no tempo change. Voice: `highpass=f=80`, `afftdn nr=12
nf=-50`. Bed ducked 12 dB under voice. Loudness measured on the file.

Failure modes: filters run before the join fix; a tempo change of 8 per
cent on a vocal track; a loop with a ringing tail; a note with no
settings.

## Choosing

- **This playbook** fits a film under about two minutes with one voice;
  does not fit a drama with many speakers, which belongs to a sound
  designer from the start.
- **Hand straight to the sound designer** fits a hero film with budget;
  the premix still saves them an hour.
- **Skip the premix** fits a silent or music-only film.
