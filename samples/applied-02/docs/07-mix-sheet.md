# 07 Mix sheet and cue list

**No one has heard this sound.** It was designed in code
(`video-editing/music-led-and-synthesised-sound.md`) and measured with
FFmpeg. Whether it sounds right is `viewer-or-person`; the final listen
before any paid use is a person's.

Source: `synthesised in code`; code `src/audio/` (version: this commit),
`tools/master.mjs`; parameters and seed 20261206 in `src/audio/build.mjs`;
tools: Node 22, FFmpeg (ebur128, alimiter); render 48 kHz, 32-bit float,
mono stems, deterministic; `third-party material: none` (no samples, no
library loops). No voice, so the stem gap of final-check item 13 is replaced
by the two measures below.

## Structure

120 bpm, a beat is 15 frames (0.5 s) at 30 fps. Chords Am, F, C, G, two
bars each (bar = 2 s). Bed: a detuned saw pad, low-passed at 900 Hz, with
a triangle pluck on eighth notes (sparse to frame 75, dense after) and a
soft 55 Hz bass pulse from frame 75. Accents: the sonic asset, ticks, a
thump, a chime and risers. Ambience: roasting crackle, room tone, door air.
Head: the bed starts at frame 0 with a 2 ms fade-in; tail: a linear fade
from frame 446 to the end.

## Cue list (frame, event, sound, length, level against the bed)

| Cue | Frame | Event | Sound | Length (f) | Level vs bed (dB) | Layer |
|---|---|---|---|---|---|---|
| A1 | 75 | stamp lands | two-note crack: E5 659 Hz then B5 988 Hz, 70 ms apart, triangle, attack 1 ms, plus a 120 ms noise burst | 9 | +3 to +6 | accent |
| A2 to A5 | 126, 150, 171, 193 | day 2 to 5 | 1200, 1350, 1500, 1650 Hz tick, 120 ms | 4 | +3 to +6 | accent |
| A6 | 228 | bag lands | 90 Hz thump with a short noise tick | 9 | +3 to +6 | accent |
| A7 | 315 | lockup | E6 1319 Hz and B6 1976 Hz bell, 1.4 s | 42 | +3 to +6 | accent |
| R1 to R4 | 75, 150, 225, 315 | cuts | filtered noise rise, 0.25 s, ends on the cut | 8 | n/a | accent |
| M1 | 83 to 155 | roasting crackle | 90 noise ticks, 12 ms | 72 | -12 | ambience |
| M2 | 0 to 449 | room tone | low-passed noise | 450 | -18 | ambience |

The sonic asset (the brand's "two-note crack at the roast-date reveal"):
`name` two-note crack; `where` the stamp lands (frame 75); `pitches` 659 Hz
then 988 Hz, an interval of a perfect fifth (ratio 1.5); `length` 300 ms;
`envelope` attack 1 ms, decay about 60 ms (exp 16 and 12); `band` 600 Hz to
4 kHz plus noise; `level` +4 dB against the bed; `usage rule` once per
piece at the stamp. The guidelines give no pitches, so these are proposed
for the creative director to own; nothing ships until someone does.

## Measures on the exported file (both files carry the same audio)

| Measure | Result | Target | Verdict |
|---|---|---|---|
| Integrated loudness | -14.4 LUFS | about -14 (social) | pass |
| True peak | -1.2 dBTP | at or under -1 | pass |
| Maximum short-term | -12.4 LUFS | n/a for social | recorded |
| Loudness range | 3.0 LU | not used for short-form | recorded |
| Mono sum (dual mono of L+R) | -14.4 LUFS, 0.0 LU from stereo | within 3 LU | pass |
| Clipping | longest run of full-scale samples 0 | under 4 | pass |
| Silence at head | first sound at 0.004 s | under 0.4 s | pass |
| Silence at tail | 0.019 s under -60 dB | under 1 s | pass |
| Clicks away from a designed onset | 0 | 0 | pass |
| Accent-to-bed gap (short-term, 0.6 s window) | A1 4.2, A2 3.7, A3 5.4, A4 3.8, A5 4.7, A6 4.4, A7 5.5 dB | 3 to 6 | pass |
| Ambience below the bed | 12.9 dB | 10 to 20 | pass |
| Cue onsets against frames | all within 0.03 frames | within 1 frame | pass |

Stems were bounced solo before the bus and measured alone (bed -15.6 LUFS,
accents -11.2 LUFS integrated over silence between cues, ambience -28.5),
with the mix gains and the master gain applied and before the bus
limiter. Spikes of first difference inside a noise burst are part of the
sound and are not counted as clicks; the test counts spikes more than 100 ms
after any placed onset. Values are in `out/measurements.json`.

Sound-off: the whole message is in the picture and the text
(`variants-and-sound-off.md`); the sound adds feel only.
