# Diagnosis: sound faults

Read when sound is noisy, distorted, thin, boomy, pumping, mono-weak,
too loud or quiet after upload, or out of sync. Same form as
diagnosis-picture.md: symptom, cause, test, fix, causes cheapest first.
A test rests only on something an input holds (input 5 includes clicks;
input 12 includes the mono-sum loudness and a long-term spectrum per
stem); otherwise it is `viewer-or-check` or `not checked`.
`viewer-or-check` is defined in inputs.md. Numbers are starting
points. [judgment]

## Noise (hiss, room, traffic)

- Causes: low recording level raised later; air-conditioning or traffic;
  noise reduction over-applied. Test: input 5 noise floor in a silent
  stretch; signal-to-noise (loudest speech minus floor,
  dialogue-cleanup.md). Under 12 dB: not savable.
- Fix: reduce 6 to 12 dB on the voice track only; high-pass; another
  take; re-record. Whether artefacts are audible is `viewer-or-check`.

## Hum and buzz

- Causes: mains hum at 50 Hz and its harmonics (100, 150, 200 Hz; the
  UAE's supply [unverified]); a ground loop; a light dimmer. Test: input
  12 long-term spectrum of the voice stem with peaks at 50 Hz and
  multiples.
- Fix: narrow notches at those frequencies, 12 to 24 dB, high-pass
  (dialogue-cleanup.md). Whether the voice sounds hollow afterwards is
  `viewer-or-check`.

## Clipping, distortion and overshoot after encoding

- Causes: recorded too hot; mix gain stacked; a limiter ceiling at 0 dBFS
  with encoder overshoot. Test: input 5 runs of full-scale samples; input
  4 true peak of the exported file against the master's: an overshoot
  after a lossy encode shows as a higher true peak in the export.
- Fix: declip first, lower the gain, set the limiter ceiling at the
  true-peak limit (loudness-standards.md). Heavy clipping (over 0.1 per
  cent of samples) cannot be repaired.

## Pumping and breathing

- Symptom: noise or music swells between words; level jumps with speech.
- Causes: compression too fast or too hard; a noise gate; a limiter over
  a loud music bed; ducking with a short release. Test: input 12 stem
  levels against time (a steady voice stem and a music stem that swells
  after each phrase); gain reduction on the compressor
  (mixing-and-loudness.md).
- Fix: slow the release (80 to 150 ms voice, 300 to 600 ms ducking);
  lower the ratio; stop at 6 dB of reduction; join duck gaps under 0.6 s.
  Whether pumping is audible is `viewer-or-check`.

## Thin or boomy speech

- Causes: a microphone far from the mouth; a lapel under clothing; a
  high-pass set too high (thin); room resonance or a bass boost (boomy).
  Test: input 12 long-term spectrum of the voice stem: little energy at
  100 to 300 Hz (thin) or a peak there (boomy).
- Fix: thin: lower the high-pass to 80 Hz, add 2 to 3 dB at 120 to 200
  Hz, remove a cut at 200 to 400 Hz; boomy: cut 3 dB at 200 to 400 Hz.
  How speech sounds on a phone speaker is `viewer-or-check`.

## Sibilance, plosives and room echo

- Sibilance (harsh "s"): input 12 spectrum of the voice stem with 5 to 8
  kHz well above 1 to 3 kHz; fix with a de-esser (sound-finishing.md).
- Plosives ("p", "b" thumps): input 12 spectrum with a burst below 120
  Hz at word starts; fix with a short high-pass on the syllable.
- Room echo: not measured by any input; `viewer-or-check`. Fix: a
  close-mic take, a light room tone bed, or text (problem-solving.md).

## Voice on one channel only

- Symptom: the voice plays on the left or right only.
- Causes: a mono clip placed on one channel of a stereo track; channel
  mapping at import. Test: input 6 channel layout (a mono source); input
  12 voice stem level per channel if reported.
- Fix: map the mono voice to both channels or the centre, then re-measure
  input 8.

## A mix that collapses in mono

- Symptom: the voice or music drops or thins on a phone or mono speaker.
- Causes: an out-of-phase pair of microphones; a stereo widener; a music
  bed with an inverted channel; a stereo effect on the voice.
- Test, in order: input 8 mono-sum loudness (dual-mono fold-down)
  of the whole mix against stereo; a drop of more than 3 LU is a
  fail. Then take the mono-sum loudness of each stem alone (input 12)
  to find which stem collapses.
- Fix: for the stem that collapses, flip the polarity of one channel or
  microphone and re-measure; for two microphones on one voice, also the
  delay fix in sound-finishing.md; fold stereo effects on the voice to
  mono; keep the voice at the centre. Re-measure inputs 8 and 12.

## Loudness changed by the platform

- Symptom: the video plays louder or quieter than the file you sent, or
  the mix sounds squashed.
- Causes: playback normalisation: platforms turn files down or up toward
  their own level, and a video platform applies its own balancing and
  publishes no exact value [S21]; a mix far from the destination's level;
  peaks near the ceiling that the encoder clipped. Test: input 4 and
  input 8 of the file as sent against the target (the targets are in
  loudness-standards.md); the platform's playback is outside the file:
  `viewer-or-check`.
- Fix: deliver near the target with true peak at or under -1 dBTP; do not
  chase loudness above the platform's level.

## Sound drifting out of sync; sound and picture of different length

- Symptom: lips and words agree at the start and drift apart.
- Causes, cheapest first:
  1. Variable frame rate video. Test: input 6 frame-rate mode.
  2. Fractional against whole rates: 23.976 against 24, 29.97 against
     30; the sound runs against the picture by a frame every 41.7 s for
     24 against 23.976. Test: input 6 frame rate of the clip and the
     project; input 9 offset at the start and the end.
  3. Mismatched sample clocks (44.1 against 48 kHz) or a two-system
     recording that drifts. Test: input 6 sample rate; input 9 at the
     start and the end.
  4. Sound and picture of different length: input 6 durations of the
     audio and video streams differ by more than 1 frame.
- Fix: convert variable frame rate once; convert sample rate once;
  re-sync in pieces or stretch by the measured ratio
  (sync-and-multicam.md). Lip sync by eye is `viewer-or-check`.

## Failure modes

- Fixing loudness by gain when the fault is peaks: read input 4 true
  peak.
- Treating phone playback as a test of the file: measure the file first.
- Removing hum with a deep wide notch.
- Declaring a fix without re-measuring inputs 4, 8 and 12.

## Detector defaults, read and run (2026-12-14)

FFmpeg's reference [S14510]; FFmpeg 6.1.1 on a synthetic file: 1 s tone,
1.5 s of very quiet noise, 1 s tone driven into a limiter.

- `silencedetect`: noise tolerance default -60 dB, minimum duration default
  2 seconds. Run here: the 1.5 s gap was not reported with defaults and was
  reported (start 1.0, duration 1.505 s) with `n=-50dB:d=0.5`. A pause
  check with defaults finds nothing shorter than 2 s; set both values
  from the room tone you measured.
- `astats`: `Peak count` of 478 samples at the ceiling in the clipped
  second, flat factor 0. A peak count above about 0.1 per cent of
  samples, or runs of 4 or more, is the clipping test in the clean-up file;
  read it per channel, not only overall.
- A detector reports what it measures, not what it means: silence is
  not a dropout if the take has a pause; compare against the transcript.

## Choosing

- Looking for dropouts in a voice track: `silencedetect` with the floor
  you measured and a minimum of 0.2 to 0.5 s.
- Looking for clipping: `astats` peak count per channel, then the
  declip step.
- Looking for hum or hiss: the spectrum or `afftdn=om=n`, not silence
  detection.
- A file that sounds fine but fails delivery: measure loudness and true
  peak, not clipping (loudness-standards.md).
