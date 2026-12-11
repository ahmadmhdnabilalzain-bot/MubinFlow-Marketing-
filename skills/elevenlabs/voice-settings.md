# Voice settings

Verified: 2026-12-10

Settings change how the same text is performed. Edit the script first
(see [prompting-and-audio-tags.md](prompting-and-audio-tags.md)); touch
settings only when the script is right and the take is not.

## The fields

- `stability` (default 0.5): lower values give a wider emotional range
  and more variation between takes; higher values are steadier and can
  turn monotone [S2].
- `similarity_boost` (default 0.75): how closely the output keeps the
  voice. On the v4 models the page calls this control Similarity;
  higher values hold the reference more tightly, which can cost some
  naturalness [S2][S10].
- `style` (default 0): exaggerates the original speaker's style. Costs
  extra compute and may add latency above 0 [S2]. Not available on
  Eleven v4 [S10].
- `speed` (default 1): below 1 slows, above 1 speeds. The documented
  range is 0.7 to 1.2; extremes may reduce quality [S8]. Not available
  on Eleven v4 [S10].
- `use_speaker_boost` (default `true`): raises similarity to the source
  speaker at the cost of some latency [S2].
- `clone_strength` (0 to 1): only for professional clones fine-tuned for
  a v4 model. The page recommends 0 for most uses and 0.5 as a fallback
  when problems appear; higher values keep more of the training
  recordings' delivery and suit voices with distinctive traits [S2][S10].

The dialogue endpoint takes `stability`, `similarity` and
`clone_strength` only [S15].

## What v4 means for settings

Eleven v4 and v4 Turbo use two settings, Stability and Similarity.
There is no Style slider and no Speed slider, and SSML is not
supported [S10]. A request to v4 that sets `speed` is therefore not a
pacing tool: control pace with punctuation, short sentences and tags
(see the prompting file). Whether the API ignores or rejects the fields
on v4 is not stated; do not send `speed` on v4, and record that the page is
silent in the job notes.

## Correcting a take (a named cause per call)

Set the values before the first call from the brief and this file; that
call is the delivery call. A second call needs a named cause from the
list below and one change, and the cause is recorded as a lesson (4dt, 4eb).

1. Fix text, voice, model and seed; make one take at the brief's settings.
2. If the delivery is flat: lower stability by 0.15 steps [judgment].
3. If it wanders, mispronounces, or changes character between takes:
   raise stability by 0.15 steps [judgment].
4. If the voice drifts from its sample: raise similarity; if it sounds
   strained or metallic after raising it, step back down [S10][judgment].
5. If a professional clone sounds too close to its flawed training
   audio (breaths, clicks): set `clone_strength` to 0 first [S2].
6. No slider ladder: if the corrected take is still wrong, change the
   voice or the model after the named cause, not the sliders.

## Seed discipline

A fixed `seed` makes comparison fair; it does not guarantee identical
audio [S2]. Compare takes only with the same seed, then change the seed
to get alternatives. Record the seed, model, voice id and settings next
to each file so a person can ask for the same take again.

## Cheap tells that settings caused

- Flat read, same pitch on every sentence: stability too high.
- Sudden shouts or giggles in a calm brief: stability too low, or a tag
  taken as a sound cue.
- Robotic sibilance and a thin, ringing tone: similarity pushed too high
  on a noisy voice.
- Rushed delivery: the voice's training audio was fast; slow it with
  punctuation, not by raising stability.
