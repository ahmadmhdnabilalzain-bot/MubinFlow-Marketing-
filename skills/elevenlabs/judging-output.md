# Judging the output

Verified: 2026-12-10

The agent cannot hear. It checks what a file and a transcript can show,
and marks the rest for a person who listens, as the video packs do
(`viewer-or-person`). Nothing is approved on the agent's word alone.

## Layer 1: what the agent measures

Measure on the file, record the number, then compare to the brief
[judgment unless sourced]:

1. Duration against the plan: speech about 1,000 characters a minute
   [S1]; sound within 10 per cent of request; music within 2 seconds.
2. Format and sample rate as ordered; mp3 at the bitrate paid for [S2].
3. Peak below -1 dBFS; no clipped samples.
4. Silence: head and tail under 0.5 s unless asked; no gap over 1.5 s
   inside a sentence.
5. Loudness: measure integrated loudness and compare with the target of
   the destination, from [platform-specs](../platform-specs/SKILL.md) and
   [video-production](../video-production/SKILL.md); the pages here give
   none.
6. Transcript match: transcribe with Scribe and diff against the script
   (see [transcription-and-alignment.md](transcription-and-alignment.md)).
   Zero errors on names, numbers and prices.
7. Seams: where clips were joined, no click and no level step above
   1 LU.
8. Rights file present: plan tier, consent for any cloned voice.

## Layer 2: what a person listens for

Ask a person to listen on a phone speaker and on headphones, once at
natural volume with the picture:

1. Does it sound like a person who means it, or like a reader?
2. Stress: are the key words (offer, price, name) the ones stressed?
3. Pace: could a tired viewer follow it at normal speed?
4. Breaths and mouth noise: natural, or sticky and loud?
5. Accent and register: right for the audience and the brand? For Arabic the
   attested-usage voice step decides (see
   [arabic-and-gulf.md](arabic-and-gulf.md)).
6. Emotion: does a tag or a setting make it sound sarcastic, tired or
   too happy for the message?
7. Anything the voice does that a human would not.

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
- Gulf accent quality: no figure; measure by ear [S1].
- Mark of AI origin: not guaranteed [S12].

## Verdict language

Report each file as one of: `passes measures, needs listener`,
`fails measure: <which>`, or `rejected: <reason>`. Never write
"sounds natural" or "approved" without a person's name beside it.

## What to check first when results are bad

1. The script: read it aloud; if you stumble, so will the voice.
2. The voice: try another voice before touching settings.
3. The model: v4 against Multilingual v2 for long steady reads.
4. Settings, one at a time, seed fixed.
5. The input recording, if a clone or a voice change is in the chain.
