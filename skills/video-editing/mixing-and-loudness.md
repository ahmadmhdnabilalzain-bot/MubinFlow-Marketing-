# Mixing
 Read when balancing speech, music and effects, ducking, equalising or
compressing. The loudness targets are in
[loudness-standards.md](loudness-standards.md). Inputs: loudness per clip,
clipping data, technical data ([inputs.md](inputs.md)). Settings are starting
points. [judgment] The viewer's report or speech-to-text read-back confirms.
Output: a mix sheet (see artifacts-sound-and-delivery.md).

## Order of work

A piece with no voice (music-led, designed sound, or sound made in code)
follows music-led-and-synthesised-sound.md for levels and gaps.

1. Clean the voice (dialogue-cleanup.md). Done when the voice track
   alone measures a steady level.
2. Set the voice: dialogue centred and mono-compatible, with the voice
   stem's integrated loudness within 1 LU of the mix target (for a
   social mix at -14 LUFS, the voice stem sits at about -14 to -15
   LUFS). Level clip by clip so the short-term loudness of speech
   varies by no more than 3 LU. [judgment]
3. Add music under the voice, then effects.
4. Duck, equalise, compress, then limit.
5. Export, measure the exported file, correct, export again.
   Done when the measured numbers sit inside the target.

## Levels for speech, music and effects

All gaps are differences in short-term loudness between stems, read
from input 12 (stem levels), measured while speech is present unless
stated. [judgment]

- Speech is the reference. Music under speech sits 12 to 18 dB below
  the voice after ducking, never under 12; near 18 for a calm, wordy
  piece, 12 dB or more for a music-led advert with one line of speech.
- The duck is 6 to 10 dB deep, so the unducked bed (intro, gaps, end)
  sits 2 to 12 dB below the voice; typically 6 to 8. Example: voice
  -15 LUFS, bed -23 LUFS, ducked -31 LUFS, a 16 dB gap.
- Music with no speech may rise no higher than the voice level and
  returns to its under-speech level 0.5 s before the next word.
- Effects: accents 6 to 10 dB below speech; ambient beds 20 to 30 dB
  below; no more than one accent per 3 seconds.
- Broadcasters complain of unclear speech under music, so dialogue stays the
  priority. [S23] A listener (the viewer's report or `audio-check`) hears
  consumer equipment as a first-time viewer would; `viewer-or-check` that speech
  needs no effort. If the measured gap is under 12 dB, lower the music first.

## Ducking

- Settings: threshold set where only speech opens it (about 6 dB below
  the voice's average level), ratio 4:1 to 8:1, range (maximum
  reduction) 6 to 10 dB, attack 50 to 100 ms, release 300 to 600 ms.
  [judgment]
- Keyframe method, where there is no side-chain: lower 3 frames before
  the first word of each phrase and raise 5 frames after the last,
  using transcript times; ramp 80 ms down, 400 ms up. Join gaps shorter
  than 0.6 s into one duck so the music does not pump.
- If the music still masks speech with the duck at 10 dB, cut the
  music's band as in equalisation below rather than ducking deeper.

## Equalisation in plain terms

- **High-pass**: removes low rumble. Voice 80 to 110 Hz.
- **Mud cut**: 200 to 400 Hz, 2 to 4 dB wide cut if the voice sounds
  boxed.
- **Presence**: 2 to 4 kHz, up to +3 dB lifts clarity; too much is
  harsh.
- **Air**: gentle lift above 8 kHz on a good recording only.
- Cut before you boost. Boost no more than 4 dB at one band.
- Music gets one carve: cut 3 dB at 2 to 4 kHz (wide) so it leaves
  room for the voice. [judgment]

## Compression in plain terms

Compression turns down the loud parts so quiet parts can be heard.
- Voice: ratio 2:1 to 3:1, threshold where only the louder words touch
  it for 3 to 6 dB of gain reduction, attack 10 to 30 ms, release 80
  to 150 ms. [judgment]
- Over-compressed voice sounds flat and tiring; stop at 6 dB.
- Limiter on the final mix: ceiling at the true-peak limit of the
  destination, not at 0 dBFS. A limiter that works more than 3 dB
  continuously has been asked to do the mix's job; lower the voice
  level instead.
- Loudness range is a result: heavy compression shrinks it. For
  short-form it is not used (R 128 s1). [S2]

## Mono and phone speakers

- Most phone playback is mono or near-mono and thin below 200 Hz.
  Fold down as M = (L + R) / 2, play M on both channels, measure it and
  the stereo mix alike, and subtract (input 8). Uncorrelated or
  identical channels give 0 LU; a drop of more than 3 LU means phase
  trouble (out-of-phase pairs). A one-channel M reads 3 LU lower
  whatever the mix, so it cannot be compared.
  [judgment] Without input 8 write `not checked: mono sum`.
- Put voice and anything essential at the centre; wide music is fine
  but check the mono sum.
- Small speakers drop bass: do not rely on low notes for the effect or
  the mood; add harmonics (a light boost at 150 to 250 Hz on the music
  stem) so the part is heard. [judgment]
- Listening on a phone speaker before sign-off is `viewer-or-check`.

## Gain staging, headroom, surround and monitoring

- **Gain staging**: set the level at every stage so the signal stays well
  above the noise floor and well below clipping. Bring recorded speech in
  with peaks around -12 to -6 dBFS; keep each stem's peaks at or below -6
  dBFS before the mix bus; raise loudness at the end, not at every stage.
  A level raised late lifts noise. [judgment]
- **Headroom**: leave room above the loudest peak so processing and
  encoding cannot clip: stems at -6 dBFS or lower, the final file's true
  peak at its destination's ceiling (loudness-standards.md). In a 24-bit or
  floating-point chain a hot level gains nothing.
- **Surround**: a layout of several channels (for example 5.1: left,
  centre, right, two surrounds and a low-frequency channel) used for
  cinema and some broadcast. A major video platform's upload guidance
  lists stereo or 5.1. [S20] Social delivery is stereo or mono because
  phones and earphones play two channels or one; deliver surround only when
  the destination's spec asks for it, with a stereo fold-down checked for
  loudness.
- **Monitoring**: the agent cannot monitor. It uses inputs: the mono sum
  (8), stem levels and spectra (12), loudness (4). How the mix sounds on
  headphones, a speaker and a phone speaker is `viewer-or-check`; ask for
  all three before sign-off, and a paid broadcast spot is read back by
  speech-to-text against its script (`automated check`).

## Failure modes

- Judging level by the meter on the timeline: measure the exported
  file, because encoders add overshoot.
- Music too loud at the end of a video: the final swell sets the
  maximum short-term loudness (R 128 s1 limit). [S2]
- Fades that bury the last word: keep the voice level until the word
  ends, then fade.
- Over-processing one clip so it sounds from another room: apply the
  same chain to clips of one scene and `viewer-or-check` the match
  by ear.

## Filter settings read from the vendor, and what they did here

Read today from FFmpeg's filter reference (2026-12-14) [S14510]; runs
with FFmpeg 6.1.1 on synthetic stems (a voice stand-in of two tones
gated on and off, pink noise as music), so the figures show how the
controls behave, not a finished mix.

- `acompressor` and `sidechaincompress`: `threshold` is a linear
  amplitude from 0.00097563 to 1 (default 0.125, about -18 dBFS), not
  decibels. Convert: 0.05 is -26 dB, 0.02 is -34 dB, 0.01 is -40 dB.
  `ratio` 1 to 20 (2), `attack` 0.01 to 2000 ms (20), `release` 0.01 to
  9000 ms (250), `knee` 1 to 8 (2.83), `makeup` 1 to 64 linear (1),
  detection RMS by default, `link` average. `sidechaincompress` adds
  `level_sc` (0.015625 to 64) and `mix` (0 to 1) and has no "range"
  control: the depth of the duck is whatever threshold and ratio give.
- Run here, voice -15.4 LUFS, music -26.7 LUFS, ratio 6, attack 80 ms,
  release 450 ms: threshold 0.05 ducked the music 11.4 dB (to -38.1,
  a 22.7 dB gap under speech); 0.02 ducked 18 dB; 0.01 ducked 23 dB.
  Raising it: 0.1 gave a 17.7 dB gap and 0.2 a 13.0 dB gap, which is
  where this pack's 12 to 18 dB table sits for this pair of levels. A
  lower threshold digs deeper because more of the voice exceeds it.
  Measure after the pass; do not trust the setting.
- `loudnorm`: `I` -70 to -5 (default -24), `LRA` 1 to 50 (7), `TP` -9 to 0
  (-2); the filter upsamples to 192 kHz in dynamic mode; two passes with
  `measured_*` and `linear=true` keep the dynamics only if the target LRA
  is not below the source and the gain does not push the peak over TP,
  otherwise it falls back to dynamic. Run here: a -17.8 LUFS mix aimed at
  -14 landed at -14.7 (single pass) and -13.7 (two-pass linear), against
  an independent `ebur128` read. The filter's own meter differed from
  `ebur128` by 0.3 LU, so verify with a second meter [S14511].
- `alimiter`: `limit` is linear (default 1), `attack` 5 ms, `release` 50
  ms, `level` auto-normalises to 0 dB unless set to 0 or disabled;
  upsample 2x or 4x first. Run here: `limit=0.89` (-1 dBFS) gave a true
  peak of -0.6 dBFS, so set the limit 0.5 dB lower than the ceiling, or
  measure with `ebur128=peak=true`.

## Choosing

- Voice with a musical bed and a side-chain available: `sidechaincompress`
  with the threshold set from the measured gap; a fixed -18 dB cut is
  cruder and pumps on pauses.
- No side-chain (a timeline editor): keyframes from the transcript times
  (the method above), because they follow the words not the level.
- Target-based delivery (a platform asks for -14 LUFS): two-pass
  `loudnorm` only when the dynamics fit; otherwise set gain by hand and
  limit, then measure.
- Short advert for broadcast: the short-form limits in
  [loudness-standards.md](loudness-standards.md); `loudnorm` LRA is not
  the target there.
- A stereo master for phones: check the mono sum before limiting; a
  limiter hides phase trouble but does not fix it.
