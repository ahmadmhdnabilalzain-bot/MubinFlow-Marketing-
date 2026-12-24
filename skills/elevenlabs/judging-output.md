# Judging the output

Verified: 2026-12-10

The agent cannot hear. It checks what a file and a transcript can show,
and marks the rest for the speech-to-text read-back, as the video
packs do
(`viewer-or-check`). Nothing is approved on the agent's word alone.

## Layer 1: what the agent measures

Measure on the file, record the number, then compare to the brief
[judgment unless sourced]:

1. Duration against the plan: speech about 1,000 characters a minute
   [S1]; sound within 10 per cent of request; music within 2 seconds.
2. Format and sample rate as ordered; mp3 at the bitrate paid for [S2].
3. True peak at or below -1 dBTP (-2 dBTP for a Spotify ad, as its
   sheet says); no clipped samples.
4. Silence: head and tail under 0.5 s unless asked; no gap over 1.5 s
   inside a sentence.
5. Loudness, within 2 LU [judgment]: social -14 LUFS, audio ad -16,
   broadcast -23; a platform or station sheet that states one wins (see
   [platform-specs](../platform-specs/SKILL.md)).
6. Transcript match: transcribe with Scribe and diff against the script
   (see [transcription-and-alignment.md](transcription-and-alignment.md)).
   Zero errors on names, numbers and prices.
7. Seams: where clips were joined, no click and no level step above
   1 LU.
8. Rights file present: plan tier, consent for any cloned voice.

## Layer 2: what the read-back checks

Read the file back by speech-to-text on a phone-speaker fold-down
and on the full mix, once at natural level with the picture; the
word error rates must be within 2 points. Then check:

1. Stress: the key words (offer, price, name) carry the loudest
   and longest words in the timed transcript.
2. Pace: words per minute within the brief's band; no pause over the
   brief's limit.
3. Breaths and mouth noise: breath and click counts and levels from
   the file, under the limits in Layer 1.
4. Accent and register: the transcript matches the script; for
   Arabic the reader panel judges dialect and register (see
   [arabic-and-gulf.md](arabic-and-gulf.md)).
5. Emotion: the tag or setting used, and a blind model reader given
   only the transcript, asked what tone the words carry; it must
   match the brief.
6. Anything in the file that a clean human take would not hold: the
   cheap tells below.

## Cheap tells of synthetic audio

- Even cadence: every sentence the same length and pitch contour.
- Rising pitch at sentence ends that turns statements into questions.
- Constant smile in the voice on bad news or a serious claim.
- Breaths placed at fixed intervals or in the wrong place.
- Names, numbers and abbreviations stressed on the wrong syllable [S8].
- A sudden change of voice character in the middle of a long read;
  cloned voices copy noise and level jumps from their sample [S10].
- Tag words spoken or an unrequested sound effect (a cough, a laugh)
  [S8].
- Metallic or whistling sibilance on high similarity settings
  [judgment].
- Tails with hiss or a faint tone after the last word [judgment].
- Music with a looping four-bar hook that never develops, or vocals that
  slur [judgment].
- Sound effects with a flat, digital tail, or a loop that clicks.

## What the platform does badly (documented or measured)

- Exact counts in sound prompts are not always followed [S6].
- Numbers on small models (Flash) without normalisation [S1][S8].
- Many `<break>` tags: speed-ups and noise on older models [S8].
- Tag reliability: "not perfect yet"; test per voice [S8][S10].
- Voice Design voices on v4: may be less performative [S10].
- Reproducing a deterministic take: seed is best effort only [S2].
- Cross-language accent carry-over on v4: not available by default [S10].
- Gulf accent quality: no figure; measure by the reader panel (Gulf reader) and
  `packages/audio-check` [S1].
- Mark of AI origin: not guaranteed [S12].

## Verdict language

Report each file as one of: `passes measures, needs listening check`,
`fails measure: <which>`, or `rejected: <reason>`. Never write
"sounds natural" or "approved" unless the automated listening
check (`packages/audio-check`, `packages/captions` read-back and the
reader panel on the transcript) names its result beside it.

## What to check first when results are bad

1. The script: read it aloud; if you stumble, so will the voice.
2. The voice: try another voice before touching settings.
3. The model: the adapter offers only `eleven_v4`; split a long read.
4. Settings, one at a time, seed fixed.
5. The input recording, if a clone or a voice change is in the chain.

## Choosing

- A voice-over for a client: run both layers, measure and read back,
  before any listener hears it; one layer alone passes bad takes.
- A bed or sound effect: layer 1 plus the listening tool; a read-back
  has nothing to read. No step waits for a person's ear.
- Arabic or mixed copy: add the Gulf reader's check; the vendor
  states no Arabic accuracy figure [S17404].
- A line failing twice for the same cause: change the script or the
  voice, not the settings; see [voice settings](voice-settings.md).
- Not suited: making takes to choose between; make one, and a second
  only for a named cause ([voice settings](voice-settings.md)).
