# Dialogue premix: the editor's pass before sound design

Verified: 2026-12-14. Topic T37. The general clean-up rules are in
[dialogue clean-up](../../../video-editing/dialogue-cleanup.md); this
file adds the premix order, the filter settings that were measured, and
the rule for when to stop and hand over to the sound-designer pack.

## What a premix is

A premix is the dialogue track made even enough that the cut can be
judged: one level, no hum, no clicks, room tone under every join. It is
not the final mix; the sound designer owns that. The editor fixes what
would mislead the picture decisions, nothing more. [judgment]

## Method, in order

1. **Fix the join first.** Every edit inside a speaker's line gets room
   tone from the same take (see the clean-up file), before any filter.
2. **Cut the rumble.** `highpass=f=80` for speech; 100 Hz for a thin
   voice and 70 Hz for a deep one. [judgment] Never above 120 Hz on a
   male voice.
3. **Hum.** Find the mains hum (50 Hz and its harmonics in the UAE) in
   a silent stretch before notching. A notch is `equalizer`, a narrow
   cut, not a wide one.
4. **Broadband noise.** `afftdn` takes `nr` (reduction in dB, 0.01 to
   97, default 12) and `nf` (noise floor, -80 to -20 dB, default -50)
   [S10900]. Start at `nr=12`; raise only while the voice still sounds
   like a person.
5. **Clicks.** `adeclick` replaces impulsive samples by interpolation
   (window 10 to 100 ms, default 55) [S10900].
6. **Level.** Bring each speaker to the same spoken level by clip gain
   first, then a gentle `acompressor`; loudness targets are in
   `video-editing/loudness-standards.md`.

## What was run here (14 Dec 2026, FFmpeg 6.1.1)

A 10 s signal: a 220 Hz tone in 1 s bursts (stand-in for speech), pink
noise at amplitude 0.01 and a 50 Hz hum. RMS of a noise-only 0.6 s
stretch (`astats`):

| Chain | Noise-only RMS | Change |
|---|---|---|
| raw | -54.0 dB | n/a |
| highpass 80 | -56.6 dB | -2.6 dB (hum partly) |
| + afftdn nr=12 nf=-50 | -64.0 dB | -10 dB |
| + afftdn nr=30 nf=-50 | -65.6 dB | -11.6 dB |
| + anlmdn s=0.0001 | -56.6 dB | none at that setting |

The tone burst measured -31.5 dB raw and -31.6 dB at nr=30. Going from
12 to 30 bought 1.6 dB and on real speech would cost the voice; the
measure shows the gain is small, so keep 12. Four 0.9-peak clicks (-0.9
dBFS) fell to -28.5 dBFS with `adeclick`. A test signal is not a voice:
repeat on real speech before the setting is trusted. Not run: `arnndn`
(it needs a trained model file, none was held) and `deesser` (not
needed on the test signal). [S10900]

## When to depart

- Voice with strong reverb: denoise does not remove room; re-record.
- Wind or generator beat in a location take: ask for a replacement
  line from the sound-designer pack's voice route.
- Arabic with emphatic consonants: de-essing is rarely needed; test
  before applying `deesser`.

## Trap

Denoise before the join fix makes the noise print change at every edit.
A second trap: stacking three denoisers, each at a modest setting, is
worse than one at a higher setting; choose one.

## Hand-over

Give the sound designer the unprocessed split tracks plus your premix
as a guide, and a note of every filter and setting used.

## Choosing

- **`afftdn`** fits steady hiss and fan noise; does not fit changing
  noise (traffic), because it learns a fixed floor.
- **`anlmdn`** fits gentle broadband smoothing; at the tested strength it
  changed nothing, so it needs a stronger setting and a listen.
- **`arnndn`** (speech model) fits voice over varied noise; needs a
  model file and a licence read for that file; not run here.
- **A person or the sound-designer pack** fits a hero film, a voice with
  reverb, any line the whole film hangs on. Do not spend filter time
  on a line that should be re-recorded.
