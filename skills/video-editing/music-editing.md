# Music editing
 Read when cutting, shortening or ending a music track. The licence and choice
of music are in video-production `music-and-sound.md`; the level under speech is
in mixing-and-loudness.md. Inputs: the track's length and tempo (beats per
minute), bar positions if supplied, the paper edit's beat times. Whether a join
sounds seamless is `viewer-or-check`. Numbers are starting points. [judgment]

## Work in bars

- One bar at 120 beats per minute in 4/4 lasts 2.0 s; in general a bar
  lasts `4 x 60 / bpm` seconds. Cut and loop on bar lines, phrases of 4
  or 8 bars; a cut inside a bar sounds like a mistake.
- Find bars from the track's beat grid or from a transient detector;
  record the bar start times as timecodes in the mix sheet notes.

## Shorten a track

1. Choose the target length from the picture. Done when the end of
   the music falls on the last frame of action within 0.5 s.
2. Find two places in the track with equal bar positions and a
   short-term level within 1 LU of each other (measurable). Whether
   the chord and density match has no input: `viewer-or-check`. Cut
   from the first and join to the second, keeping the beat grid
   unbroken (the cut removes whole bars).
3. Crossfade 2 to 8 frames at the join, or 1 to 2 beats for a smooth
   join; place the join under speech where possible.
4. Check the removed length is whole bars: `removed seconds = bars x
   bar length`. Done when it matches within 1 frame.
5. The viewer's report or `audio-check` judges the join (`viewer-or-check`).

## Starting a track

- Enter on a bar line, in line with the first value moment or under the
  second sentence of speech (rhythm-by-format.md).
- Fade in 6 to 12 frames, or start on a downbeat with a short riser.

## Endings

- A planned ending (a "button": the last chord and a short tail) is the
  best. Land the final hit on the last frame of action, or on the
  logo frame; the tail rings under the end card for 0.5 to 1.5 s.
- With no button: fade the music out over 1 to 2 bars (4 to 8 beats;
  at 120 bpm and 24 fps, 48 to 96 frames), finishing as the call to
  action finishes. A hard stop works only after a loud last note, with
  3 frames of silence.
- Never fade a track so slowly that the music is still audible after the
  end frame's text has been read.

## Loops and stings

- A loop is a whole number of bars that starts and ends at the same
  point in the chord progression. Repeat at most 3 times in a 30 second
  piece; vary with an effect or a filter after repeat 2.
- A sting (a 1 to 3 second logo or transition sound) goes on the beat
  nearest the logo's arrival, within 2 frames; keep it 6 dB under the
  voice if speech is near.
- Do not stack a sting on top of a button.

## Failure modes

- A join across different tempos or keys: choose a second join point
  or use an effect hit to cover it.
- Music that outstays the picture: cut earlier.
- Music beat dictating every cut: see rhythm-by-format.md.
- Using a track edit as if it were a new licensed work: an edit of a
  licensed track is still that licence.

## Filter settings read from the vendor, and runs (2026-12-14)

FFmpeg's `acrossfade` and `afade` [S14510], FFmpeg 6.1.1 here.

- `acrossfade`: `d` duration (default set by `ns`, 44100 samples), `c1` and
  `c2` curves, `o` overlap (on). Trap: the default is a number of
  samples, not seconds; at 48 kHz it is 0.92 s, and an 8 s pair came out
  7.08 s long. Write `d=` in seconds.
- Curve choice matters: two uncorrelated pink-noise clips crossfaded
  2 s with the default linear `tri` curve dipped 2.5 dB at the midpoint
  (-24.9 to -27.4 dB RMS); `qsin` (quarter sine) held the level (-24.4).
  Use `qsin` for two different pieces of music, `tri` only when the two
  sides are the same material (a loop point cut in the same bar).
- `afade`: `t` in or out, `st` start, `d` duration, `curve` from 20+
  names (`tri` default, `qsin`, `exp`, `log`, `hsin`), so write the curve.
  A fade-out on `tri` sounds as if it lingers; `qsin` or `exp` reaches
  silence at a more natural rate.
- Bar arithmetic as above: at 90 bpm in 4/4 a bar is 2.667 s, so a cut that
  removes 4 bars removes 10.667 s; confirm it lands within one frame.

## Choosing

- Two different music cues joined mid-piece: equal-power (`qsin`)
  crossfade, one or two beats, under speech.
- A loop point in the same cue: a short `tri` crossfade, 2 to 8 frames,
  only on a bar line.
- A hard stop is right only after a loud last note; a quiet ending needs
  a fade checked by `audio-check`.
- A client's track is too short: loop whole bars twice, then end on its
  button; stretching tempo is the last resort because it smears
  transients [judgment].
