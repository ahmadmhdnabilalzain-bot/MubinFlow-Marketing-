# Dialogue and audio clean-up
 Read when speech has noise, hum, clicks, breaths, bad edits or clipping.
Inputs: loudness per clip, clipping and silence detection, transcript
([inputs.md](inputs.md)). Settings are starting points from practice. [judgment]
Controls named exist in code-driven renderers; for example FFmpeg offers a
high-pass filter, a denoiser, a de-clicker and measuring filters. [S24] The
viewer's report or speech-to-text read-back confirms. Output: the clean-up
column of the mix sheet.

## Order of work

Clean in this order; each step is done when its measure improves and
the next step starts on the result.
1. Repair clipping (declip) before anything else: later gain or
   compression bakes the distortion in.
2. Remove hum and buzz.
3. Remove broadband noise.
4. Remove clicks, pops and mouth noise.
5. Control breaths and plosives.
6. Fix edits (room tone, crossfades).
7. Level and compress (mixing-and-loudness.md).

## Judge before you fix

- Estimate the signal-to-noise ratio: loudest speech level minus the
  noise floor in a silent stretch, in dB. At 30 dB or more the clip is
  clean; 20 to 30 fixable; 12 to 20 hard; under 12 consider re-record.
  [judgment]
- Clipping: more than 0.1 per cent of samples at full scale, or runs
  of 4 or more, is audible distortion. Light clipping can be repaired;
  heavy clipping cannot.
- Intelligibility: compare transcript confidence per word with the
  measured signal-to-noise ratio (inputs 1 and 5). Words under 0.6
  confidence where the ratio is 30 dB or more point to mumbling, not
  noise. [judgment]

## Noise and hum

- **Mains hum** sits at 50 Hz and its harmonics (100, 150, 200 Hz) in
  the UAE supply [unverified]. Use narrow notches at those frequencies,
  12 to 24 dB deep, Q about 30; whether the voice sounds hollow
  afterwards is `viewer-or-check`.
  [judgment]
- **Rumble and air-conditioning**: high-pass at 70 to 90 Hz for male
  voices, 90 to 110 Hz for female voices. Higher steals body.
  [judgment]
- **Hiss and broadband noise**: sample 0.5 to 1 s of pure noise,
  reduce 6 to 12 dB. More than 15 dB leaves processing artefacts; stay
  at 12 dB or less and `viewer-or-check` by ear that none are
  audible.
  Noise reduction last in the chain, never on the loud music bed.
- **Reverb**: do not remove heavy room echo by processing; cover it
  with a close-mic take, a light room tone bed, or text
  (problem-solving.md). A small echo can be reduced 3 to 6 dB.
- **Wind and handling thumps**: high-pass at 120 Hz on the affected
  stretch only; compare the transcript before and after (input 1)
  and `viewer-or-check` that the words survive.

## Clicks, pops, mouth noise, breaths

- Clicks and pops: remove by waveform repair or a de-click pass; a
  click is a single sample burst under 10 ms. Re-read the transcript
  around each repair (input 1); the viewer's report or the speech-to-text
  read-back confirms that the neighbouring words are intact.
- Plosives ("p", "b"): reduce the low burst below 120 Hz with a short
  high-pass on that syllable, 6 to 12 dB.
- Sibilance ("s"): where a band reading shows 5 to 8 kHz more than
  6 dB above 1 to 3 kHz during speech, reduce 5 to 8 kHz by 3 to 6 dB;
  without a band reading, `viewer-or-check` by ear.
- Breaths: lower 6 to 10 dB rather than delete; a deleted breath
  makes the voice sound edited. Delete only where they collide with
  the next word or in a hook. [judgment]
- Lip smacks: remove singly where the click detector flags them
  (input 5); `viewer-or-check` by ear that any left are acceptable.

## Room tone and edits inside words

- Capture 5 or more seconds of room tone from the same scene (ask the
  person to record it on the shoot; brief it in
  [video-production](../video-production/SKILL.md)). Place it under
  every dialogue edit so the noise floor never drops to digital
  silence. If none exists, take the quietest 1 s from the clip.
- Cut on silence or on the plosive of the next word, not mid-vowel. Edits inside
  a word need a crossfade of 2 to 6 ms. No input measures pitch, so whether the
  join is inaudible is `viewer-or-check`; where the read-back finds a jump, cut
  at the word boundary instead.
- Never cut a final consonant: keep 2 frames of tail
  (rhythm-by-format.md).
- Join takes from different mics at a breath or a consonant, then add
  matching room tone and a matching tonal curve.
- Keep 0.2 s of room tone before the first word and 0.4 s after the
  last. [judgment]

## Filler words, repeats and pauses without changing meaning
 Name the fillers from the transcript (input 1 with word times): English "um",
"uh", "er", "like", "you know", "I mean", a leading "so"; Arabic "يعني" (ya'ni,
"meaning"), "طيب" (tayyib, "okay"), "هاه" (haa) when they carry no sense.
Procedure; done when the transcript before and after differs only in the listed
filler tokens.
1. List each candidate with its time. Done when each has a word.
2. Check it is a filler and not meaning. Keep a qualifier ("about",
   "maybe", "I think", "some days"), a negation, a number, a name, and "so"
   or "like" when they mean consequence or comparison. Never remove a hedge
   that makes a claim true (storytelling.md).
3. Keep hesitation that is the point: in a testimonial a pause before an
   emotional line is content, not a filler (cutting-craft.md).
4. Remove at word boundaries with a 2 to 6 ms crossfade and room tone under
   the join; leave the breath and a pause of 0.1 to 0.2 s so the rhythm
   survives. Remove a repeated word or restart ("the, the roast") and keep
   the cleaner one.
5. Do not remove them all: leave about one in four in conversational
   speech so it still sounds like a person. [judgment]
6. Compare the transcript before and after as strings; any difference other
   than the listed fillers is a `fail`. Cover a visible jump with a
   cutaway or a punch-in (cutting-craft.md). Whether it sounds natural is
   `viewer-or-check`.

## When a line cannot be saved

Classify before spending time:
- **Saved by processing**: hum, steady noise, light clipping, clicks.
- **Saved by substitution**: take another take, cut the line, replace
  it with text on screen, or ask the client's talent to record the line again
  (voice-over, adaptation rules in video-production ai-video.md if a
  synthetic voice is proposed; that needs written consent).
- **Cannot be saved**: speech under 12 dB above a changing noise
  (traffic, music, crowd), heavy clipping, heavy room echo, two
  voices overlapping. State it in the check report with the timecodes
  and recommend the client's talent re-record.
Never let the agent create a replacement voice of a real person
without written consent (video-production ai-video.md).

## Failure modes

- Noise reduction over music or the whole mix: damages the tail of
  words; apply to the voice track only.
- Fixing the sound of a long hum with a deep notch: the voice gets
  hollow. Prefer a cut at the exact frequency, narrow, and check.
- Normalising before cleaning: noise rises with the gain.
- Judging by the waveform only: the viewer's report or speech-to-text read-back
  confirms and on a phone speaker.

## Filter settings read from the vendor (2026-12-14)

FFmpeg's filter reference, read today [S14510]; these are the defaults and
ranges, then what was measured here with FFmpeg 6.1.1 (the test tone and
noise are synthetic, so they show direction, not a verdict on real speech).

- `highpass`: frequency default 3000 Hz, 2 poles (12 dB per octave, 6 dB
  per pole per octave). Trap: calling it with no frequency removes the
  voice. Run here: a 1 kHz tone fell 19.4 dB with the default; with
  `f=90` it fell 0.0 dB. Always write `f=` (80 to 110 Hz for voice).
- `afftdn`: `nr` (reduction, 0.01 to 97 dB, default 12), `nf` (noise
  floor, -80 to -20 dB, default -50), `tn` tracking off by default, `om`
  output modes (`o` filtered, `n` the noise alone). Use `om=n` to hear what
  is being removed. Run here, white noise with a 100 Hz hum, RMS -43.9 dB:
  nr 6 gave -47.7, nr 12 gave -49.6, nr 24 gave -50.6, nr 40 gave -50.7:
  past 12 dB the gain is under 1 dB while the artefacts grow. Setting `nf`
  too high (-30 against a true floor near -45) took 10.5 dB off the
  total, which is the speech being eaten; measure the floor first.
- `bandreject` (notch) at 100 Hz, Q 30: took 0.9 dB off the mixed
  signal, so a hum 30 dB under the noise is not worth a notch; fix the
  loudest component first.
- `adeclick`: window 10 to 100 ms (default 55), overlap 50 to 95 per
  cent (75), threshold 1 to 100 (2; lower finds more clicks), burst 0 to
  10 (2). Raise the threshold if words lose their edges.
- `deesser`: `i` intensity 0 to 1 (default 0, so it does nothing until
  set), `m` ducking amount (0.5), `f` frequency content kept (0.5), `s=e`
  to listen to the removed sibilance.
- `anlmdn` (non-local means): strength default 0.00001, patch 2 ms,
  research 6 ms, smooth 11; slow, for steady hiss on a voice stem.
- `arnndn` (a neural denoiser) needs a model file; `mix=-1` plays the
  removed noise. Model files are a download: `needs the owner` to approve
  one for client audio.
- `silenceremove`: thresholds default to 0 (digital silence), so room
  noise is never "silent" unless `start_threshold` and `stop_threshold` are
  set in dB, such as -50dB.

## Choosing

- Steady hiss under a voice: `afftdn` at 12 dB with a measured floor; use
  `anlmdn` only if the result still hisses and time allows.
- Hum with harmonics: narrow notches at 50, 100, 150 Hz, one at a time,
  each checked; not a broad cut.
- Clicks and mouth noise: `adeclick` on the voice stem alone; a manual
  repair of a single flagged click beats a global pass on a clean take.
- Heavy music or traffic under speech: no filter saves it; re-record or
  cover with text (the "cannot be saved" list above).
- A neural denoiser: only where the owner has approved the model file and
  the voice is checked after; it can invent artefacts on Arabic fricatives
  [judgment].
- A quiet noise floor and a loud client: do nothing; processing a clean
  clip makes it worse.
