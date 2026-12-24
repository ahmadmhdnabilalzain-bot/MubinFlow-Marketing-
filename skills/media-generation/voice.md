# Voice

Verified: 2026-12-06

Speech comes from ElevenLabs. The picture and film models make no
voice-over, so a voice-over is never requested from them.
Arabic, names, numbers and dates: voice-arabic.md. Consent for a
real voice: `video-production/permits-and-consent.md` and
[compliance](../compliance/SKILL.md). Parameters:
model-parameters.md.

## Piece and step

A voice track is one piece and one step: one request for the whole
script, so one voice, one model and one read. Only a script longer
than the model's character limit is split. Then every part is a
declared step on the same model, using the continuity fields
(`previous_text`, `next_text`, `previous_request_ids`) [S9]. A
rewritten script is attempt 2 of the same step, never a new step; a
change of model applies to the whole track and is attempt 2
(attempt-budget.md). Choose the voice from the free library previews;
a paid test line counts. Write the worst case on the sheet before the
first call: two calls per step.

## Choosing the model

- Eleven v4 (`eleven_v4`): 90+ languages including Arabic, up to
  100,000 characters per request on the maker's page (plan to 10,000:
  the adapter refuses more), audio tags, IPA. The maker calls it
  a net upgrade over v3 in almost every case [S1][S6]. On v4 the Style
  and Speed controls are not available and SSML is not supported
  [S2]. `language_code` takes ISO 639-1 codes [S2].
- Eleven v3: 70+ languages, 5,000 characters [S6].
- Multilingual v2: 29 languages, Arabic listed with a UAE
  variant, 10,000 characters; reads numbers and currency more
  naturally than Flash v2.5 [S1][S6]. `language_code` is not
  supported for multilingual_v2 models [S9].
- Flash v2.5: 32 languages, 40,000 characters, smaller and faster,
  reads symbols and numbers worse [S1][S6]. Not for client scripts.
- Use v4. The adapter does not offer Multilingual v2, because a
  request on it cannot name a language: fix a misread or drift in the
  script or pronunciation dictionary (second-attempt.md).

## Choosing the voice

1. Take the voice from the client's brand sheet if recorded;
   otherwise choose from library previews by language, age, register
   and pace and record the voice id. Previews are free.
2. A delivery already in the voice's training data lands more
   readily; a voice that never whispered may follow `[whispers]`
   less well [S1]. Pick a voice that already sounds like the
   delivery.
3. One voice per piece and per series.
4. Warmth, emotion, accent and fit to the brand cannot be judged by
   the agent: the viewer's report if sure, otherwise a measured check
   (judging.md).

## Anatomy of a speech request

1. The final script, rewritten for the ear (below).
2. `model_id` and voice id, set explicitly.
3. Delivery directions as audio tags where they apply.
4. Pronunciation help (voice-arabic.md).
5. `voice_settings`, set explicitly (below).
6. `apply_text_normalization`, set explicitly: `on` for client
   scripts that contain numbers, `off` only if every figure is
   already written as words [S9].
7. `output_format`, set explicitly (see below).
8. An expected length from the word count.

## Settings

- Stability: default 0.5. Lower values allow more expressive,
  varied delivery; higher values hold the performance near a fixed
  baseline [S2][S9]. Start at 0.5; for flat explainer narration
  0.65 to 0.75; for an energetic ad 0.35 to 0.45. [judgment]
- Similarity: how closely output adheres to the reference voice;
  higher can cost naturalness [S2]; API default 0.75 [S9]. Keep the
  default; raise only for a clone that drifts. [judgment]
- Speed: not available on v4 [S2]. Pace on v4 is set by the script:
  cut words or lengthen sentences, and add pauses with ellipses and
  audio tags. To use a speed value, change to a model whose own
  settings show it, per the host's parameter list. Pack default:
  change the script before the model.
- Style: not available on v4 [S2]; leave at 0 elsewhere (default).
- Clone Strength: professional clones on v4, start at 0% [S2].
- Seed: optional, best effort, not guaranteed [S9].
- Output format: the default is `mp3_44100_128`; higher bit rates
  and PCM need higher plans [S9]. The editing step needs a lossless
  or high-bit-rate source: take what the host's plan allows and
  write it on the sheet. Loudness is set in editing.

## Controls

- v4 and v3 do not support SSML break tags; control pauses with
  audio tags, ellipses and text structure [S1]. Other models take
  `<break time="x.xs" />` up to 3 seconds; many breaks in one
  request can make speech speed up or add artefacts [S1].
- Audio tags such as `[whispers]` direct delivery on v4. A tag can be
  read as a sound effect; describe voice quality plainly (`[low,
  gravelly voice]`) [S1].
- Ellipses add pause and weight; capital letters add emphasis [S1].
  Capitals on at most one word a sentence. [judgment]
- Emotion guidance written as plain text may be spoken aloud and
  must then be cut in post [S1].

## Rewriting the script for the ear

- Sentences of 12 to 18 words, one idea each. [judgment]
- Write numbers, currency, dates, times, units, abbreviations as
  they are spoken (voice-arabic.md for Arabic; for English, see the
  English rules there).
- Remove anything that only reads on a page: brackets, slashes,
  "see below", hashtags, URLs, emoji.
- Put the brand name where a pause can precede it.
- English narration runs about 150 words a minute; Arabic slower
  (voice-arabic.md). Fit the script to the slot before the first
  call, not after: pace cannot be set on v4. [judgment]
- Tolerance: accept a read within about 5 per cent of the slot, and
  trim or pad in editing; outside that, rewrite the script, which
  is attempt 2 of the same step. [judgment]

## One voice across a series or several clips

Trigger: "the voice changes between clips", "part 3 sounds older",
"part 5 is faster", the same voice name in every request. A voice name
is a label, not a performance: each request is a new read, so sameness
has to be set and then measured.

1. Pin, and write on the sheet for every part: voice id, model id,
   settings (stability, similarity, speed where the model has it),
   `apply_text_normalization`, output format, seed if used. Done when
   no field differs between parts without a written reason. A part
   made on another model than its neighbours is the first suspect: a
   call that names no model gets whatever the host defaults to.
2. Diff the record of the odd part against a good one, field by field.
   Common differences: model, a changed stability value, a script
   with other punctuation or tags, a part split at a different place,
   a clone re-trained between parts. Done when the one difference is
   named.
3. Measure what can be measured. Words per minute per part from the
   timed transcript (judging.md): a part more than about 10 per cent
   off the series median is a pace fault [judgment]. Loudness per part
   from the measured values: more than about 1 LU between parts is a
   level fault to fix in the mix, not by a new read [judgment]. "Sounds
   older" cannot be measured: the viewer's report if sure, otherwise
   hold the part until a viewer's report sets it beside a good one.
4. Change one thing in the odd part: restore the pinned model and
   settings, then re-read. A pace fault on v4 is cured in the script
   (shorter or longer sentences, pauses), never by a speed value the
   model lacks. Seed makes a comparison fairer but does not guarantee
   the same audio [S9].
5. For a long script cut into parts, give each the `previous_text` and
   `next_text` fields so the read carries across the join [S9], and cut
   at sentence ends. Done when parts joined in the edit show no change
   of voice at the join.
6. Only the odd parts are re-read, each with a named cause; a re-read is
   attempt 2 of its step (attempt-budget.md). A part still odd after
   that is the managing director's decision, with the option of re-reading the
   whole series on one model.

## Cloning

Consent for a real voice, and what it must cover, is in
`video-production/permits-and-consent.md`; the provider's own bar is
in never-in-a-request.md. Training a clone is a paid step and must be
in the header.

- Source quality matters: clean audio, one speaking style [S2].
- Cross-language: v4 speaks the target language fluently and does
  not carry the clone's accent over [S2]. Tell the client.
- Whether a clone sounds like the person: the viewer if sure,
  otherwise a measured check.

## Judging speech

judging.md: the timed transcript checks which words the transcriber
heard, not how they sounded.

## Failure modes

- Writing pace as a speed setting on v4.
- A page-style script: numbers misread.
- Stacking many tags: delivery becomes unstable.
- Flash for a script full of numbers.
