# Mix recipes for short ads and ducking

Verified: 2026-12-21

Read when balancing a voice, a bed and effects for a reel, story or
short spot, and when ducking music under speech with a side-chain.
The levels file holds the numbers by role; this file turns them into
recipes by kind of ad, with settings and a measured check. It
extends [levels, ducking and bands](levels-ducking-and-bands.md) and
[phone playback](phone-playback.md). Lines carry ids (`MIX1`). [judgment]

## Three kinds of ad, three recipes

- MIX1. Voice-led (a talking face, a voice-over): voice first. Bed
  12 to 18 dB under the voice in speech, 6 to 8 dB between lines;
  accents 6 to 10 dB under the voice; room bed 20 to 30 dB under.
- MIX2. Music-led (no speech, captions carry the words): the bed is
  the lead. Effects ride on it, 3 to 6 dB under; the biggest change
  in the bed is on the reveal. No ducking needed unless a line
  appears.
- MIX3. Sound-off first (most feed viewing): design the piece so it
  works muted (captions, picture), then mix it as voice-led or
  music-led for the viewer who turns sound on. Never let the sound
  carry a fact the picture and captions do not.
- MIX4. Mixed (a line, then music): the bed ducks for the line, then
  opens. Plan the open: a 6 to 10 dB rise over 10 to 20 frames after
  the last word.

## Side-chain ducking with ffmpeg

- MIX5. A side-chain compressor lowers the bed by the voice's level.
  Starting settings: threshold 0.02 (about -34 dB), ratio 6, attack
  15 ms, release 350 ms, makeup 1. Attack too fast clicks and
  pumps; release too slow keeps the bed low after the word.
- MIX6. Recipe (voice `v.wav`, bed `m.wav`):
  `[1:a]asplit=2[sc][vo]; [0:a][sc]sidechaincompress=threshold=0.02:
  ratio=6:attack=15:release=350[duck]; [duck][vo]amix=inputs=2:
  normalize=0[out]`. The package's `duck(music, voice, out)` does
  the same side-chain with no model.
- MIX7. Measure the result in the speech windows, not the whole
  file: the bed must sit 12 dB or more under the voice there. If
  the gap is under 12 dB, lower the bed first, then deepen the duck.
- MIX8. Depth 6 to 12 dB is the working range. Deeper than 12 dB
  sounds like the music is switched on and off; shallower than 6 dB
  does not clear the voice.
- MIX9. A gain curve (as in the engine's mix plan) is steadier than
  a compressor for short pieces with known speech windows: 6 to 12 dB
  deep, ramp down 3 to 6 frames before the word, ramp up 12 to 24
  frames after. Use the curve when the transcript is timed; the
  side-chain when it is not.
- MIX10. Carve, then duck: cut the bed 3 dB around 1 to 4 kHz and
  high-pass it at 150 Hz while the voice speaks, so the duck can be
  shallower and the bed stays full between lines.

## Effects against the voice

- MIX11. Spot effects in speech: 6 to 10 dB under the voice, and
  not on a stressed syllable. Move a hit to the gap, or pick a
  frame where the voice breathes.
- MIX12. Whooshes and risers sit above 4 kHz in speech windows. A
  bass-heavy accent under speech makes the voice muddy.
- MIX13. Duck effects from the voice like the bed, or give them a
  fixed 3 dB cut in the speech band while the voice speaks.
- MIX14. An effect on the last word of the line is the first thing a
  viewer remembers: place it after the word, not on it.

## Generated voice

- MIX15. A generated voice arrives clean, with no room. Add the
  same bed under all shots so the voice sits in a place, and a
  light room (0.2 to 0.4 s, 10 per cent) so it is not in a vacuum.
- MIX16. A generated voice has an even level; do not compress it
  again. A little de-essing only if s sounds hiss on a phone.
- MIX17. Arabic and English lines in one piece: balance the two by
  measured short-term loudness, within 2 LU of each other. Never
  leave the level to the take.

## Order of work

1. Voice first, set to the target short-term loudness.
2. Bed under it at the gap rule, then the duck.
3. Effects at their gaps.
4. Whole-mix loudness to the target; the limiter takes at most about
   3 dB at the loudest peaks.
5. Phone check: give a band-limited mono copy (the phone playback
   file) to the listening tool; low effects must still read.
6. Export and measure: integrated loudness, true peak, loudness
   range, clipping, the speech-window gap.

Done when the measures are written beside the targets in the sound
pass, and the heard checks have the listening tool's note or "not heard".

## Choosing

- Known speech windows (a script with times): gain curve. Unknown or
  live: side-chain.
- A bed with its own mix of lead and drums: carve then duck. A sparse
  bed: duck only.
- A short ad with a voice and one accent: skip the side-chain and
  place the accent in a gap.

## Failure modes

- Pumping: the bed breathes with every syllable. Slow the release to
  350 to 500 ms, lower the ratio to 4, or switch to the gain curve.
- Voice buried by the bed after the duck: the unducked sum was
  too loud. Lower the bed first (levels file, sum before duck).
- A click at the duck start: attack under 5 ms. Use 10 to 20 ms.
- The bed rises with a gulp after the line: release too short or the
  open too fast. Use 18 frames.
- The mix passes the loudness target and fails on a phone: the
  voice relied on low frequencies. Check the phone copy and add 2 to 3
  dB at 2 to 4 kHz on the voice.

Source: ffmpeg `sidechaincompress` and `amix` options run on this
machine on 2026-12-21 (a 220 Hz bed ducked by an 800 Hz voice,
measured loudness fell as expected); the duck depth, ramp and gap
numbers are from the levels file and the engine's mix plan.
