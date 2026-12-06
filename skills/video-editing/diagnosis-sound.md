# Diagnosis: sound faults
 Read when sound is noisy, distorted, thin, boomy, pumping, mono-weak, too loud
or quiet after upload, or out of sync. Same form as diagnosis-picture.md:
symptom, cause, test (an input or `viewer-or-person`), fix, causes cheapest
first. Numbers are starting points. `viewer-or-person` means the viewer's report
(input 14) when one is given and sure, otherwise a person; a measurement beats
the viewer. [judgment]

## Noise (hiss, room, traffic)

- Causes: low recording level raised later; air-conditioning or traffic;
  noise reduction over-applied. Test: input 5 noise floor in a silent
  stretch; signal-to-noise (loudest speech minus floor, dialogue-
  cleanup.md). Under 12 dB: not savable.
- Fix: reduce 6 to 12 dB on the voice track only; high-pass; another
  take; re-record. Whether artefacts are audible is `viewer-or-person`.

## Hum and buzz

- Causes: mains hum at the supply frequency and its harmonics; a ground
  loop; a light dimmer. Test: input 5 or a spectrum reading with peaks at
  steady multiples of one frequency.
- Fix: narrow notches at those frequencies, 12 to 24 dB, high-pass
  (dialogue-cleanup.md). Whether the voice sounds hollow afterwards is
  `viewer-or-person`.

## Clipping and distortion

- Causes: recorded too hot; mix gain stacked; limiter ceiling at 0 dBFS
  with encoder overshoot. Test: input 5 runs of full-scale samples;
  input 4 true peak of the export over the ceiling.
- Fix: declip first, lower the gain, set the limiter ceiling at the
  true-peak limit (loudness-standards.md). Heavy clipping (over 0.1 per
  cent of samples) cannot be repaired.

## Pumping and breathing

- Symptom: noise or music swells between words; level jumps with speech.
- Causes: compression too fast or too hard; a noise gate; a limiter over
  a loud music bed; ducking with a short release. Test: input 12 stem
  levels against time (a voice stem that is steady and a music stem that
  swells after each phrase); reduction in dB on the compressor
  (mixing-and-loudness.md).
- Fix: slow the release (80 to 150 ms voice, 300 to 600 ms ducking);
  lower the ratio; stop at 6 dB of reduction; join duck gaps under 0.6 s.
  Whether pumping is audible is `viewer-or-person`.

## Thin or boomy speech

- Causes: a microphone far from the mouth; a lapel under clothing; a
  high-pass too high (thin); a bass boost or room resonance (boomy); a
  phone speaker with no bass. Test: input 4 and a spectrum reading of the
  voice stem: a missing 100 to 300 Hz region (thin) or a peak there
  (boomy).
- Fix: thin: lower the high-pass to 80 Hz, add 2 to 3 dB at 120 to 200
  Hz, remove a cut at 200 to 400 Hz; boomy: cut 3 dB at 200 to 400 Hz.
  How speech sounds is `viewer-or-person` on a phone speaker and
  earphones.

## A mix that collapses in mono

- Symptom: the voice or music drops or thins on a phone or mono speaker.
- Causes: out-of-phase pair of microphones; a stereo widener; a music bed
  with an inverted channel; a stereo effect on the voice. Test: input 8
  mono-sum loudness against stereo; a drop of more than 3 LU is a fail.
- Fix: flip the polarity of one channel or microphone and re-measure; fold
  stereo effects to mono on the voice; keep the voice at the centre
  (sound-finishing.md). Re-measure input 8.

## Loudness changed by the platform

- Symptom: the video plays louder or quieter than the file you sent; the
  mix sounds squashed on the platform.
- Causes: playback normalisation: platforms turn files down or up toward
  their own level (a music platform normalises to -14 LUFS [S22]; a
  video platform applies its own balancing and publishes no exact value
  [S21]); a mix far from the platform level; peaks near the ceiling that
  the encoder clipped. Test: input 4 and input 8 of the file as sent
  against the target (loudness-standards.md); the platform's playback is
  outside the file: `viewer-or-person`.
- Fix: deliver near the target with true peak at or under -1 dBTP; do not
  chase loudness above the platform level.

## Sound drifting out of sync

- Symptom: lips and words agree at the start and drift apart.
- Causes, cheapest first: variable frame rate video; audio and video at
  mismatched clock rates (44.1 against 48 kHz); a two-system recording
  that drifts; a proxy with a different start offset. Test: input 9 at
  the start and at the end of the clip; input 6 frame-rate type, sample
  rate and start offsets.
- Fix: convert variable frame rate once; convert sample rate once; re-sync
  in pieces or stretch by the measured ratio
  (sync-and-multicam.md). Lip sync by eye is `viewer-or-person`.

## Failure modes

- Fixing loudness by gain when the fault is peaks: read input 4 true
  peak.
- Treating phone playback as a test of the file: it is a test of the
  player, so measure the file first.
- Removing hum with a deep wide notch.
- Declaring a fix without re-measuring inputs 4, 8 and 12.
