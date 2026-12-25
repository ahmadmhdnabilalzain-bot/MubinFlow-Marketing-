# Studio effects, family 7: motion core and sound design

Part of `s3-studio-effects.md`. 30 fps. Legend and short addresses in
the index. This family is built first: the others call it.

Shared rules for the family:

- Pure functions of the frame number, the properties and a seed; no
  clock. Everything below returns a number or a list of frame numbers.
- Sound is designed from events in the composition; sounds are
  synthesised by us or licensed; nothing is copied from a library or
  a template. Loudness and mix numbers are the video-editing pack's
  (cited, not restated).
- Test: golden tables (curve value at frames 0 to n) stored as data;
  a sound cue is tested from its waveform: peak position in samples,
  envelope length, spectrum band, loudness.

## M1 `core.curves`: one library of curves and springs

- Sees: nothing alone; it decides how everything moves.
- Params: bezier (x1, y1, x2, y2) with x within 0 to 1; named set;
  springs by mass, stiffness, damping (and the friendlier pair
  `bounce` 0 to 1 with `duration`) [V M10]; step and linear.
- Published values (P): Carbon productive standard (0.2, 0, 0.38, 0.9),
  entrance (0, 0, 0.38, 0.9), exit (0.2, 0, 1, 0.9); expressive standard
  (0.4, 0.14, 0.3, 1), entrance (0, 0, 0.3, 1), exit (0.4, 0.14, 1, 1)
  [V NPM @carbon/motion 'tarball']; duration tokens 70, 150, 400 ms
  named fast-01, moderate-01, slow-01 in its README [V CB]; Material
  and the pack's library (standard, decelerate, accelerate, emphasized,
  exponential out, back out) [P pack easing-and-springs].
- Rule set (checkable): exits 70 to 80 per cent of the entrance;
  opacity and blur never use overshoot; one family per piece; larger
  things take longer on the same curve [V FL: larger elements more
  time] [V pack].
- Springs: frames-to-rest and overshoot table per (k, c) at 30 fps from
  the damped solution; the default `k 200, c 20` settles by frame 14
  with 4.3 per cent overshoot [P pack].
- Test: golden tables; curve monotone where declared; value at p = 1
  exactly 1 after clamp.
- Seen: tokens and eases in published design systems [V CB, FL, AT];
  spring parameters [V M10]; ease names and the visual editor [V GS
  Eases].
- OSS: yes (anime.js and motion MIT; our own solver).

## M2 `core.stagger`: offsets across a set of items

- Sees: nothing alone; it spreads start times over items.
- Params: each (frames between starts) or amount (total spread),
  from (first, last, centre, edges, index, random with seed), grid
  (rows, columns, axis), ease on the spread, reverse for RTL.
- Time: 2 to 4 frames between items for lines and words, 1 for
  characters (Latin only); spread under 18 frames in total.
- Use: any set of siblings. Misuse: stagger on exits (slow); a
  stagger whose last item finishes after the reading time starts.
- AR: `from` flips to the start edge by the language flag.
- Test: start frames equal the formula; last-finish frame returned to
  the caller so the composition can check it.
- Seen: `stagger`, `from`, `amount`, `grid`, ease on the stagger are
  documented [V GS Staggers]; the same in other libraries [K].
- OSS: yes.

## M3 `core.settle`: overshoot and bounce with real physics

- Sees: a value reaches its target, goes past a little, settles; or a
  falling thing bounces with shrinking height and faster repeats.
- Overshoot, the published form: `value + amp x sin(t w) / exp(decay t)
  / w` with `w = 2 pi freq` and `amp` the incoming velocity, so the
  speed matches at the join; freq 2 to 4 Hz, decay 4 to 8; higher
  frequency gives lower overshoot; you do not set the amplitude
  directly [V MS bounce article: freq 3, decay 5; 3D swing freq 2,
  decay 5].
- Bounce: a series of parabolas losing energy; as height falls the
  bounces come faster; a sine of abs() is wrong [V MS]. Params:
  strength 0 to 1 (height lost per bounce), squash 0 to 4 (stretch and
  squash companion curve) [V GS CustomBounce], bounces 2 to 6.
- Use: scale and position of objects that arrive (level 3 and 4).
  Misuse: type at level 1 or 2; opacity.
- Time: overshoot peak by frame 7 to 11 and rest by 14 to 27 depending
  on spring; bounce total 24 to 45 frames.
- Test: peak overshoot within 0.5 per cent of the table; velocity at
  the join continuous within 2 per cent.
- Seen: expression-driven overshoot and bounce in compositing tools
  [V MS]; custom bounce and wiggle eases [V GS].
- OSS: yes (our solver; MS code is not copied, its mathematics is
  described in the article and is textbook).

## M4 `core.beat-grid`: music time as frames

- Sees: nothing alone; it gives cuts and accents their frames.
- Params: tempo 60 to 180 bpm (or analysed beat times), time signature,
  swing 0 to 30 per cent, offset in frames, subdivisions, accent
  pattern; snap function (nearest beat within +/- 2 frames).
- Time: at 30 fps a beat at 120 bpm is 15 frames; at 128 bpm 14.06
  (rounded per beat from the exact time, not accumulated).
- Use: P8 cuts, accents, joins, counters. Misuse: cutting on every
  beat (a cut every 7 frames is a flicker).
- Test: frame list equals `round(n x 60 x fps / bpm)`; drift over a
  60 s piece under 1 frame.
- Seen: beat-synced edits in short-video editors [K]; the packs'
  rhythm-by-format.
- OSS: yes (analysis by open beat trackers: licence check).

## M5 `snd.cues`: synthesised sound effects for motion events

- Sees: (hears) a soft whoosh under a join, a thud on a hit, a tick on
  a counter, a pop on a badge, a riser into a reveal, a sub swell under
  a logo, a click on a UI tap.
- Params per cue: type, length 4 to 60 frames, envelope (attack,
  decay), spectrum (noise band low and high cut-off), tonal part
  (pitch, glide), stereo width 0 to 1, level in dB below the voice
  (-12 to -24 for whoosh, -6 to -12 for a hit), seed.
- Time: whoosh peak at the middle frame of the join; hit starts 1 to 2
  frames before the visual hit (sound is heard as simultaneous if it is
  not late) [E]; riser ends on the reveal frame.
- Use: all pieces with sound on; Misuse: a whoosh on every move; hits
  on calm brands; sound that outlasts the event.
- Test: peak sample index within +/- 1 frame of the cue frame; band
  energy ratio per type; no clipping (peak under -1 dBFS).
- Seen: sound-effect libraries in editors and template packs [K, S MK];
  Remotion ships a sound-effects package with ready cues [V RM list:
  `@remotion/sfx`] (we synthesise our own: no files copied).
- OSS: yes (Web Audio or offline synth in node; FFmpeg filters).

## M6 `snd.mix`: ducking, loudness and the voice first

- Sees: (hears) music steps down under speech and returns; effects sit
  beneath the voice; the piece ends on a clean tail.
- Params: duck depth 6 to 12 dB (music must end 12 to 18 dB under the
  voice), attack 3 to 6 frames, release 12 to 24 frames, threshold
  from the voice, low-cut of music 100 to 200 Hz under the voice,
  loudness target per platform (the video-editing pack's),
  true-peak ceiling, fade out 15 to 45 frames.
- Use: every piece with voice. Misuse: pumping (release under 6 frames);
  music louder than the voice in the 1 to 4 kHz band.
- Test: measured loudness per segment; duck depth within 1 dB; voice-
  to-music ratio in speech frames at least 12 dB.
- Seen: ducking defined [V WP/Ducking]; side-chain compression,
  loudness normalisation, mixing and tempo filters exist in FFmpeg
  [V FF: sidechaincompress, loudnorm, amix, afade].
- OSS: yes (FFmpeg).

## M7 `core.level-guard`: a checker that holds a piece to its motion level

- Sees: nothing; it refuses or warns on a composition that breaks its
  declared motion level (1 to 4).
- Rules (from the pack, as code): level 1 no overshoot, travel under
  12 px; level 2 slides under 32 px, stagger under 4 frames; level 3
  springs under 5 per cent, parallax under 3 per cent; level 4
  springs under 17 per cent; full-frame scale under 20 per cent per
  second; per-frame step limits; at most one flash per 2 seconds;
  moving text at rest before its reading time [P pack restraint,
  principles, kinetic-type].
- Test: a corpus of compositions that must pass and must fail.
- Seen: motion principles of published design systems: functional,
  natural, consistent, appealing [V FL]; human, clarity, accessible,
  performant [V AT].
- OSS: no; ours.

## M8 `core.composer`: timelines, holds and reading time

- Sees: nothing; it lays events on a timeline with overlap and holds.
- Params: sequence (each starts at the previous start plus offset),
  parallel, hold, label, overlap 0 to 100 per cent of the previous
  event, total length solver (joins shorten length), reading-time
  budget per text event from the video-editing formula.
- Use: every composition; this is what makes pieces overlap instead
  of marching in step (see "what separates" in the index).
- Test: total length equals sum minus overlaps; no event ends after
  the piece; reading time met for every text.
- Seen: sequence and transition-series models of code renderers [V RM;
  pack in-code]; timelines with labels in GSAP [K].
- OSS: yes (own).
