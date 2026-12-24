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
   sheet is silent, ask the client how an Arabic name is said, then
   run the speech check (`audio-check`).
5. **Effects**: each effect sits where the plan puts it, is the kind
   asked, has no stray words, starts and ends clean. A bed with no
   layers where the plan lists layers is `LAYER-MISSING`.
6. **Music**: tempo and mood as the plan says; a loop joins cleanly;
   the licence is recorded; no lyric where none was asked
   (`music-mood-and-tempo`). A bed that paid media will carry also
   passes the pre-spend match test below.
7. **Sacred audio**: a call to prayer or recitation is held at once;
   see "Sacred audio" below.
8. **Decide and write**; a refusal names the cause and one change
   (a different read of the script, a model change for the whole
   track, a shorter script).

## Pre-spend test of a generated music bed (study only)  A generated bed is
refused for every client piece.

Use when a bed made by a generator will sit under a piece that money
is about to promote. A generated bed can still match a catalogue
recording and be claimed, muted or blocked, and the platform that
claims it is the one that carries the spend. The test costs a day, not
the budget. Do it on the exact export.

1. **Papers.** The generator's terms for commercial and advertising use, with
   date and plan, are on file; the prompt named no artist, song or lyric, and
   no reference audio was supplied [judgment]. Missing papers stop the spend;
   no test replaces them. No generated bed goes in a client piece, on any plan.
2. **Match test on the platform that will carry it.**
   - YouTube: upload the export unlisted or private with Checks on;
     the Copyright check searches for copyrighted content and shows
     what is claimed [S62][S18621]. A match under Content ID can block,
     monetise for the owner or track, by country; a vertical video of 1
     to 3 minutes counts as a Short and is blocked on an active claim
     whatever the policy [S63][S18622] (read 2026-12-14).
   - Meta: a pre-publish match test this pack has read does not
     exist [unverified]. Use a track from the platform's own licensed
     sound library for ads where the brief allows, read its terms on the
     day of the spend (Sound Collection terms: licensed for use in
     content on Meta products only, page modified 16 March 2022, read
     2026-12-14) [S65][S18623], or post the export as a non-promoted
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

## Sacred audio

A call to prayer or a recitation of the Quran in a film, a voice
track or a music bed. Use for any request with "call to prayer" or
"recitation" in the plan, the script or the cut.

1. **A generated call to prayer or recitation is never accepted.** A
   model can garble the words, and a made-up sacred voice is a
   respect fault whatever the audio sounds like. Hold it; do not
   spend a second attempt on it. Done when the row reads `held:
   sacred audio route`.
2. **Two routes** (`sacred audio route`), one is chosen in writing:
   - **A licensed recording**: the licence record on file, the rights
     holder named, and an automated match test on the export (the
     recording is the one licensed, the words are not altered, no
     cut or fade clips a phrase). Done when all three are on record.
   - **Removal**: the audio comes out and the shot stands without
     it. This is the default when no licence is on file by the time
     of release. Done when the re-export has no sacred audio.
3. **Name the owner of each route by role and what the hold blocks.**
   Licensed route: the film producer finds the licence; the sound
   designer places it; the creative director signs the choice. Removal
   route: the film editor cuts it and the sound designer re-mixes.
   The hold blocks the grade lock, the read-back and the release.
   Compliance gets the consent and respect question through the
   creative director
   ([voice and likeness](../frameworks/voice-and-likeness-stop.md)).

Worked (invented): a brand film for an Abu Dhabi dates grower, "Liwa
Gold", 45 s, has a generated call to prayer under a dawn shot of the
grove at 00:03 to 00:11. Step 1: held, because the generator made the
words and no check can confirm a generated recitation. Step 2: no licence is
on file and release is Thursday. Default route: removal. Step 3:
film editor lifts the audio from the dawn shot; sound designer
re-mixes a wind and bird bed. The hold blocks the read-back and the
release; the re-export is re-measured whole. Output line: `held:
sacred audio route; removal; film editor; blocks release`.

## Choosing

- A Short or reel with a music bed: the strictest case; an active claim
  blocks a YouTube Short whatever the owner's policy [S18622].
- A long film for a brand channel: a claim may only monetise or track;
  still a refusal under the playbook, since the bed is replaced.
- A bed from a platform's own library: use it only inside that
  platform's products [S18623]; the same file elsewhere is a new
  licence question.
- A voice that is only too loud: do not refuse; level is the mix's.

## Traps

- "No match found" read as permanent; results are not final [S18621].
- Testing a different export from the one that will run.
- Assuming a library track licensed for Meta is cleared for a TV spot or
  another platform [S18623].
- Treating a lyric or a named artist in the prompt as harmless.

## Decision points
- A voice track is one step: one voice, one model, one read; a
  rewritten script is attempt 2 of the same step, not a new step.
- A track that is only too loud or too quiet is not refused: level is
  set in the mix. A track that clips is refused.
- A cloned or likeness voice of a real person stops the asset, consent
  or not.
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

## Hand-in check
Before sending, ask yourself:
- Is any call to prayer or recitation generated? Then it is held, with
  its route and owner named.
- Does the refusal give the reason in one sentence and the nearest
  workable route (4gi)?

## Effort
A voice track: 10 minutes plus the read-back where flagged.
