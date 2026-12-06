# Mix sheet: rim_c0601_vid_9x16_enar_v1

Project: Rimal Roastery reel. Version v1. Destination: vertical social
(Instagram Reels, TikTok, YouTube Shorts). Everything below is
synthesised in code (`src/audio/`): no recording, no sample, no loop
library. Nobody has listened to it: the whole mix is
`person to confirm`. Measurements are on the exported file
(`out/rimal-reel-master.mp4`), with FFmpeg 6.1.1, `ebur128` filter
with `peak=true` (BS.1770 gating, EBU Tech 3341), run by
`tools/measure_audio.mjs`; the full numbers are in
`out/measurements.json`.

## Stems

A1 music (no voice in this piece)
- Source: `src/audio/music.mjs`, `voices.mjs`: kick, bass, plucked
  strings (Karplus-Strong), detuned saw pad, hats, clap, tom rolls,
  two risers, a button chord; 120 bpm, D minor flavour, 8 bars.
- Clean-up: none needed (no noise, no hum). Fade in 5 ms at frame 0
  (no click); fade out last 0.1 s.
- EQ: pad low-passed at 1.1 to 2.4 kHz; bass low-passed at 420 Hz; no
  carve at 2 to 4 kHz is applied because no voice sits there (the
  pack's 3 dB carve is for speech: not applicable).
- Duck: none (no speech to duck for).
- Level in the final mix: integrated -11.8 LUFS (stem alone, gain-
  matched, measured before the bus compressor).
A3 effects: crack pair, thud, two knocks, stamp slam.
- Source: `src/audio/sfx.mjs`. Trim -6 dB against the music stem.
- Level: integrated -16.0 LUFS (stem alone, gain-matched); loudest
  short-term -17.6 LUFS. One accent at least every 3 s is avoided: the
  cues are at 3.50, 3.65, 9.53, 10.00, 10.33, 12.00 s (the pairs are
  the designed exceptions: two-note crack, two knocks).
Bus: compressor 2.5:1, threshold 0.15 (about -16.5 dBFS), attack 4 ms,
release 90 ms; then loudness gain by linear normalisation to the
target, with the true-peak ceiling at -2 dBTP (`loudnorm`, two passes,
`tools/mix.mjs`). Estimated limiter work: about 1.7 dB at the loudest
peaks (pass-one peak -6.3 dBTP, gain +6.1 dB, result -1.7 dBTP); under
the pack's 3 dB. The first mix, without the bus compressor, needed
about 3.9 dB: see the history in `09-check-report.md`.

## Measured on the export
| Measure | Value | Target | Pass |
|---|---|---|---|
| integrated | -13.9 LUFS | about -14 | pass |
| true peak | -1.7 dBTP | at most -1 | pass |
| mono sum | -14.0 LUFS (0.1 LU below stereo) | within 3 LU | pass |
| loudness range | 2.8 LU | none for adverts | recorded |
| max short-term | -12.7 LUFS | none set for social | recorded |
| max momentary | -11.5 LUFS | none set | recorded |
| sample peak | -1.8 dBFS | below full scale | pass |
| full-scale run | 0 samples | under 4 | pass |
| head silence | 0.0 s | under 0.4 s | pass |
| tail silence | 0.02 s | under 1 s | pass |
| stem gap voice to music | not applicable | 12 dB | no voice |

Target source: social video, about -14 LUFS integrated, true peak
-1 dBTP or lower (`skills/video-editing/loudness-standards.md`, a
judgement: no platform publishes one). The 0.1 LU gap between the
stereo and mono readings suggests no phase trouble.

## Not measured, so not claimed
- Whether it sounds good, balanced, or masks nothing: no one has
  listened. Whether it plays well on a phone speaker (the pack asks
  a person to listen on one): `person to confirm`.
- Sound-to-picture offset on the exported file (input 9): not run.
  By construction the cues are placed at frame-exact times (06).
