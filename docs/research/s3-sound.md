# S3 F7b: the sound engine, what was built and what was measured

Unit F7b, "Part B" of `docs/briefs/s3-f7-core-and-sound.md`. Code in
`packages/studio/src/sound/`, tests in `packages/studio/tests/sound/`.
Specification: `s3-studio-effects-7-core-sound.md`, items M4 to M6.

## What nobody heard

No cue, no mix and no bed in this unit has been heard by a person or by
a listening model. An agent cannot listen. Everything below is a
measurement of samples (peak position, envelope, spectrum, loudness) or
the reading of a spectrogram picture made by FFmpeg. A cue can pass
every test here and still sound thin, harsh or silly. The listening tool
must hear it before any of it is used for a client.

## What is in the folder

- `rng.ts`, `dsp.ts`, `reverb.ts`, `fft.ts`: seeded noise, biquads,
  envelopes, a short reverb, an FFT.
- `recipes.ts`, `cues.ts`: the seven cues and their renderer (M5).
- `place.ts`, `track.ts`: events to cues with frames; cues on one track.
- `mix.ts`, `speech.ts`, `render.ts`: the mix plan as a filter graph;
  speech windows; the two loudness passes (M6).
- `grid.ts`, `finder.ts`: the beat grid and the beat finder (M4).
- `signals.ts`: the generated bed, a voice-like signal, a click track.
- `doc.ts`, `index.ts`: the `DOC` list and the exports.

## Cues (M5)

Every cue is a mono recipe, panned and given a short reverb when
`width` is above 0, normalised to a peak of -3 dBFS, then lowered by its
`gainDb`. Same seed, same samples inside one build (see the risks).

- whoosh: band-passed noise swept 260 to 2800 Hz, sin-squared
  envelope; peak at the middle; 0.97 of energy in 200 to 6000 Hz.
- hit: sine gliding 150 to 46 Hz plus a low-passed noise thump; peak at
  the start; 1.00 of energy in 20 to 300 Hz.
- tick: a 4.2 kHz noise burst and a 2.1 kHz ping; start; 1.00 in 1.5 to
  9 kHz.
- pop: sine gliding 900 to 330 Hz, fast decay; start; 1.00 in 250 to
  1200 Hz.
- riser: noise swept 180 to 6500 Hz and a rising tone, building to the
  end; peak at the end; 1.00 in 150 to 9000 Hz.
- sub swell: a 52 Hz sine and a weak octave, swelling; middle; 1.00 in
  30 to 130 Hz.
- click: a 2.6 kHz noise burst and a 1.1 kHz ping; start; 1.00 in 0.9 to
  6 kHz.

Measured at 30 fps, seed 7 (peak time is the centre of the loudest
25 ms of RMS, so a cue that peaks at its start reads 0.013 s):

Cue, frames: designed peak, measured peak dry / with reverb, last
point within 30 dB of the peak (dry), peak level.

- whoosh, 30: 0.500 s, 0.497 / 0.497 s, 0.874 s, -3.00 dBFS.
- hit, 18: 0.000 s, 0.013 / 0.013 s, 0.492 s, -3.00 dBFS.
- tick, 5: 0.000 s, 0.013 / 0.013 s, 0.033 s, -3.00 dBFS.
- pop, 8: 0.000 s, 0.013 / 0.013 s, 0.184 s, -3.00 dBFS.
- riser, 36: 1.200 s, 1.185 / 1.185 s, 1.188 s, -3.00 dBFS.
- sub swell, 45: 0.750 s, 0.747 / 0.758 s, 1.345 s, -3.00 dBFS.
- click, 4: 0.000 s, 0.013 / 0.013 s, 0.025 s, -3.00 dBFS.

Every peak is within one frame (0.033 s) of its designed frame. The
reverb tail is 0.22 s and is added only when `width` is above 0.

Spectrograms (FFmpeg `showspectrumpic`, log level scale, 48 kHz). They
were drawn into a scratch folder and are not committed. What each shows
against what the cue should be:

- **whoosh**: noise that rises, peaks at 0.5 s and falls; the energy is
  concentrated under 3 kHz with a skirt to about 12 kHz at -80 dB. Right
  shape; the upward sweep of the filter is not obvious on the picture
  because the noise is broad (Q 0.9). It is a soft swell, not a sweep.
- **hit**: a bright vertical smear at the start to about 10 kHz that is
  gone in 0.1 s, then a low line near 50 Hz that rings to 0.6 s. As
  designed. The low line shows fine ripples: the 46 Hz period, not a
  fault.
- **tick**: a 25 ms burst, brightest at 2 to 6 kHz, with a thin 2.1 kHz
  line to 0.075 s. It also reaches the top of the spectrum at about
  -50 dB for 30 ms. That is the sharp 0.2 ms attack; it will read as
  brighter than the band test says. Worth a listen.
- **pop**: one tonal line that falls from 900 Hz to under 400 Hz and
  decays over 0.4 s. As designed. A faint ladder of partials between 1
  and 4 kHz below -90 dB.
- **riser**: noise whose bright region climbs from low to 8 kHz, a tone
  line climbing from 160 to about 960 Hz, and a hard stop at 1.2 s, the
  reveal frame. After the stop only the reverb of the tone remains.
- **sub swell**: one line at 50 Hz in a lens-shaped envelope, nothing
  above 3 kHz. Faint vertical hairlines are a property of the picture
  at this frequency, not of the signal (the tests find 1.00 of the
  energy under 130 Hz). A 50 Hz tone is inaudible on a phone speaker;
  the second harmonic (104 Hz) barely helps. Say so to anyone who
  expects to hear it on a phone.
- **click**: as tick but shorter (20 ms) and lower (2.6 kHz and a 1.1 kHz
  line).

## Placement

Events go in, cues with frames come out (`place.ts`). A whoosh peaks at
the middle of its join (the length is 1.5 times the join, 8 to 60
frames). A hit starts 1 to 2 frames before the picture (default 1.5;
any other value asked for is clamped into that range). A riser ends on
the reveal frame. A counter's ticks are spread evenly over its span.
Accents (whoosh, hit, pop, sub) closer than 3 seconds produce a warning:
the video-editing pack allows at most one accent per 3 seconds
(`mixing-and-loudness.md`). A cue that would start before frame 0 is
moved to 0 with a warning. Default levels under the voice: whoosh -18,
hit -8 (from the specification); tick -20, pop -12, riser -16, sub -14,
click -18 are this unit's choices, since the specification gives no
figure for them.

## Mix (M6)

The plan (`planMix`) is a filter graph with the inputs voice, music and
optionally fx.

- **Duck**: music is lowered by the stated depth (6 to 12 dB, default
  8) inside the speech windows. The ramp down starts `attackFrames`
  (3 to 6, default 4) before the window and the ramp up ends
  `releaseFrames` (12 to 24, default 18) after it. Windows less than
  0.6 s apart are joined (the pack's rule against pumping). It is a
  gain curve written from the windows, not a side-chain compressor:
  the reduction of `sidechaincompress` depends on the voice level, so
  its depth cannot be held within 1 dB. `detectSpeech` finds the
  windows in a voice stem, with the threshold 6 dB under the voice's
  average level, as the pack says.
- **Low cut**: a high-pass on the music (100 to 200 Hz, default 150),
  active only inside the speech windows.
- **Levels**: from the stem loudness the caller measures (pack input
  12). Music sits `bedGapDb` (default 8) under the voice, effects
  `fxGapDb` (default 8). In speech the voice is `bedGap + duck` over the
  music, 16 dB by default; the plan warns below 12 dB (final-check 13).
- **Fades**: out 15 to 45 frames (default 30), in optional.
- **Limiter, then loudness**: `alimiter` at 0.4 (-8 dBFS), then the two
  loudnorm passes `src/audio.ts` already uses, with its `TARGET_LUFS`
  and `TARGET_TRUE_PEAK` imported, not restated (numbers:
  `skills/video-editing/loudness-standards.md`).

Measured on audio made here (an 11 s voice-like signal, a bright bed,
`tests/sound/mix.test.ts`):

- Duck depth read in the band above 500 Hz against the same music with
  no speech: within 1 dB of the stated depth at 6, 8 and 12 dB (the test bound).
- Music is within 0.5 dB of the undipped level away from the windows
  (0.2 to 1.4 s and 5.8 to 6.4 s); within 1 dB 0.25 s before a window
  opens, and within 3 dB 0.7 s after one closes.
- Voice over music in speech: at least 12 dB (16 dB by the plan).
- Rendered with both loudness passes: -14.2 LUFS integrated and -1.8
  dBTP against the targets of `src/audio.ts`; no decoded sample above
  0.99.
- Without the limiter the same signals came out at -15.1 LUFS: the
  synthetic voice has peaks 13 dB over its loudness and the true-peak
  ceiling stops the lift. Real voice is usually calmer; the limiter at
  -8 dBFS is a safe default, not a finding about real recordings.

The mixed ten-second sequence (voice at 2 to 4.5 s and 6 to 9 s, a warm
bed, a whoosh, a riser into a hit, a pop, six ticks and a sub swell) was
drawn as a spectrogram. It shows: the voice as three horizontal formant
bands (about 0.7, 1.2 and 2.6 kHz) exactly in the speech windows; the
whoosh at 0.3 to 0.8 s; the riser climbing to a hard edge at 5.0 s where
the hit starts; the pop at 6.7 s; six thin vertical lines 0.2 s apart
(the ticks); the sub swell as a low line from 8.5 s. The music is
visible only below 1 kHz and is dark in speech, as intended. Effects
are visible mainly in the gaps between speech.

## Beat grid and finder (M4)

`beatGrid` lists `round(n x 60 x fps / bpm + offset)` for each beat,
from the exact time, so nothing accumulates: over 60 seconds at any
tempo from 60 to 180 and any of 24, 25, 30 and 60 fps the rounding error
of every beat is at most half a frame (property test). Swing delays the
off subdivisions by up to 30 per cent of a subdivision (30 per cent puts
an eighth note at 0.65 of the beat). `snapToBeat` snaps within 2 frames.
`cutsTooDense` flags cuts under 8 frames apart at 30 fps.

`findBeats` decodes with FFmpeg at 22.05 kHz, takes spectral flux of
log magnitude (window 512, hop 128), tempo by autocorrelation with a
log-Gaussian preference around 120 bpm, beats by dynamic programming
(Ellis 2007), then snaps to onset peaks and refines the tempo by a
line through the beat times. Written here from the published method.

Measured on synthetic click tracks, 16 s, at every whole tempo from 60
to 180 bpm with varying offsets: tempo within 0.5 bpm in every case,
beats within 4 ms (the tests allow 1 bpm and 1 frame = 33 ms). The fix for
the worst case was an octave rule (a slower tempo is swapped for its
double when the double's autocorrelation is at least 0.8 of it).
Limits: a click track is the easiest possible input. Soft or
syncopated music will do worse; the finder assumes one tempo; the
faster octave can win where the music has strong off-beats. The offset
`FLUX_BIAS` (6.8 ms) was measured on clicks and may differ for real
onsets. Nothing was tried on real music: none is in the repository.

## The bed

`renderBed` makes a pad (detuned saws, low-passed, a slow swell) and a
soft pulse at the tempo, in three moods: calm (open fifths, low-pass 900
Hz, quiet pulse), warm (minor ninth chord, 1.5 kHz) and bright (major
ninth, 3.2 kHz, clearer pulse). It is for test pieces and nothing else.
It is a drone with a heartbeat, not a composition: no melody, no
changes, no ending. It is not music a client should hear, and it has
not been heard by anyone. Its use is to give the mix and the sync tests
something with a spectrum and a tempo, so no piece here needs a sound
file from outside.

## Departures from the brief and known gaps

- Cue peak is read on a 25 ms RMS envelope, not the sample peak, for the
  noise cues: a noisy sample peak can sit a frame from its envelope.
- Tick, click and pop are shorter than their slot (20 to 190 ms against
  133 to 267 ms). The test for them checks they never outlast the slot
  and are not shorter than 20, 12 and 40 ms.
- Ducking is a gain curve from speech windows, not a side-chain.
- A limiter was added to the graph (the pack: duck, equalise, compress,
  then limit). There is no compressor on the voice: this unit does not
  process the voice.
- The mix test uses a 1 LU tolerance on loudness (the pack's R 128
  tolerance), not an exact match.
- No image or audio file is committed; the spectrograms were looked at
  and described, as above.

## Risks

- Determinism is exact on one build, not proved across machines. The
  synthesis uses `Math.sin`, `Math.cos`, `Math.exp` and `Math.pow`,
  whose last bit can differ between JavaScript engines. The noise
  generator is integer-only and identical everywhere. The test compares
  two runs on the same machine (bit for bit) and measured levels
  (loosely); there is no stored hash.
- All thresholds were tuned on the signals made here.
- FFmpeg 6.1 is assumed: `highpass` with `enable=`, `alimiter`,
  `loudnorm`, `volume eval=frame`.
