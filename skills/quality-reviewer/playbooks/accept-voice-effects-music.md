# Playbook: accept or refuse a voice, effect or music asset

## Trigger
A request of kind `voice`, `effects` or `music` has completed.

## Inputs
The plan row; the file; measured loudness, true peak, clipping,
duration and silence at the ends; for speech, the timed transcript
and the approved script; the viewer's report (sound questions need
the watch-and-hear viewer); the brand's voice guidance; the licence
record for music.

## Steps
1. **Measure first.** Loudness and true peak by the BS.1770 method
   [S3], clipping, length, silence at each end. Done when each number
   is written. Clipped samples fail `CLIP`: gain cannot repair them,
   refuse. A true peak over the ceiling with no clipped samples is a
   note for the mix, not a refusal
   ([faults](../frameworks/fault-catalogue.md)).
2. **Voice: compare the transcript with the script** as strings. A
   differing word is first a question about the sound: the transcriber
   may be wrong. Ask the viewer, or run the audio read-back
   (`audio-check`), for the word said
   before spending an attempt (`names-and-prices-said`).
3. **Voice: judge length** within 5 per cent of the slot, pace and
   breath against the brief; tone and warmth from `voice-tone`.
4. **Voice in Arabic**: the language, dialect (Gulf or standard) and
   the pronunciation of names are as the brand sheet says; where the
   sheet is silent, an Arabic name's pronunciation and dialect are a
   person's item.
5. **Effects**: each effect sits where the plan puts it, is the kind
   asked, has no stray words, starts and ends clean. A bed with no
   layers where the plan lists layers is `LAYER-MISSING`.
6. **Music**: tempo and mood as the plan says; a loop joins cleanly;
   the licence is recorded; no lyric where none was asked
   (`music-mood-and-tempo`). A bed that paid media will carry also
   passes the pre-spend match test below.
7. **Decide and write**; a refusal names the cause and one change
   (a different read of the script, a model change for the whole
   track, a shorter script).

## Pre-spend test of a generated music bed

Use when a bed made by a generator will sit under a piece that money
is about to promote. A generated bed can still match a catalogue
recording and be claimed, muted or blocked, and the platform that
claims it is the one that carries the spend. The test costs a day, not
the budget. Do it on the exact export.

1. **Papers.** The generator's terms for commercial and advertising
   use, with date and plan, are on file; the prompt named no artist,
   song or lyric, and no reference audio was supplied [judgment]. Missing
   papers stop the spend; no test replaces them.
2. **Match test on the platform that will carry it.**
   - YouTube: upload the export unlisted or private with Checks on;
     the Copyright check searches for copyrighted content and shows
     what is claimed [S62]. A match under Content ID can block, monetise
     for the owner or track, by country [S63].
   - Meta: a pre-publish match test this pack has read does not
     exist [unverified]. Use a track from the platform's own licensed
     sound library for ads where the brief allows, read its terms on the
     day of the spend [S65], or post the export as a non-promoted
     test post and watch the audio status before boosting [judgment].
3. **Read the result as dated, not final.** "No match found on
   (date)" is a pass for that day; results can change later [S62]. Any
   claim, mute or block is a refusal with one change: replace the bed,
   not "dispute and wait".
4. **Order and time.** Papers first (nothing to spend), the match
   test next, the spend last; allow one working day between the test
   and the first spend, and re-test if the file changes by one frame of
   audio.
5. **Write** the platform, the date and time, the result, and the file
   name tested. Done when the line is in the review.

## Decision points
- A voice track is one step: one voice, one model, one read; a
  rewritten script is attempt 2 of the same step, not a new step.
- A track that is only too loud or too quiet is not refused: level is
  set in the mix. A track that clips is refused.
- Cloned or likeness voices need consent on file; none on file stops
  the asset.
- Sound with no viewer that can hear: the items are
  `viewer-or-check`; the measures still decide clipping and length.

## Quality gate
[Attempt checklist](../checklists/attempt-acceptance.md), sound items.

## Output
An attempt review; for a refusal, the code and the one change.

## Failure modes
- Refusing a voice on a transcript error.
- Accepting a pleasant read that says a wrong price.
- Judging tone from the transcript.

## Effort
A voice track: 10 minutes plus the read-back where flagged.
