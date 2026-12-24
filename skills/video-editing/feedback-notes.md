# Feedback notes

Read when reviewing a cut and returning notes to an editor, the client or
another agent. A note is the form in which a senior editor's judgement
travels: it says where, what was seen and from what, why the viewer
cares, what to do, and how urgent. Output: a `feedback-note` set, one
per cut, in the form below. Examples use the fictional Rimal Roastery and
Daleel Home Care. [judgment]

## Definition

A feedback note set is a numbered list of notes for one version of a cut.
Done when every note can be actioned by someone who has not seen the cut:
it gives the timecode range, the evidence, the reason, the exact change
and the priority; and every note that rests on hearing or moving picture
says `viewer-or-check`.

Fields per note:
- `n`: note number.
- `range`: `HH:MM:SS:FF to HH:MM:SS:FF` at the cut's frame rate.
- `observed`: what was seen, with the input it came from (one of the
  fourteen in inputs.md, or `viewer-or-check`) and a value.
- `why`: what it does to the viewer (loses attention, misreads a claim,
  cannot read the text, trusts less).
- `change`: the specific edit as numbers and names (cut which shot to what,
  move what by how many frames, set what to what).
- `priority`: `P1` fix before sign-off; `P2` fix unless the schedule
  forbids; `P3` consider. A fail in the final check
  (final-check.md) is always `P1`.

Rules: one note, one change; cite the input; no taste words without a
measure ("slow" needs the shot length); never say "fix the sound" without
a value; end with the score sheet outcome
(scoring-sheet.md). A note that rests on motion, sound or feel cites the
viewer's report (input 14) with its range and sureness, or says
`viewer-or-check`; where a measurement and the viewer disagree the
measurement wins and the note says so. Arabic lettering notes always say
`automated check`.

## Filled example (header)

```
Feedback notes  rim_c0142_vid_9x16_ar_v2  24 fps  reviewer: agent
Score sheet: total 76 of 110; lines below 6: Pacing 5, Sound 5, Colour 5,
Titles 5; Hook, Story and Clarity 6 (at the floor).
Decision: return with notes. P1: 7  P2: 5  P3: 0
```

## Twelve model notes

Sorted by priority, then timecode. The cut is 30 s at 24 fps; the
title-sheet safe zone is the vertical-ad margin set (see
artifacts-look-and-titles.md).

### P1

1. `00:00:02:12 to 00:00:10:00` Structure. Observed (input 1): the claim
   "We roast on Monday and we ship on Tuesday" is spoken at 00:00:02:12
   with no proof on screen until 00:00:10:00. Why: the viewer hears a
   claim with nothing to believe it for 7.5 s. Change: lay a 2 s excerpt
   of S006 (courier handover) as a cut-away over 00:00:07:12 to
   00:00:09:12, covering the words "ship on Tuesday". P1.
2. `00:00:04:00 to 00:00:05:00` Titles. Observed (title sheet, input 2):
   the claim title "Three dates to remember" holds 1.0 s; its reading
   time is 2.7 s (English) and 2.4 s (Arabic), so the shared hold is 3.2 s
   (rhythm-by-format.md). Why: the viewer cannot read it. Change: extend
   the out to 00:00:07:05 (77 frames at 24 fps) and shorten the next shot
   by the same. P1.
3. `00:00:05:00 to 00:00:09:00` Sound. Observed (input 12): the gap
   between voice and ducked music is 8 dB while speech is present (target
   12 to 18). Why: the music crowds "Monday"; whether it masks on a phone
   speaker is `viewer-or-check`. Change: duck the music a further 6 dB
   with attack 80 ms and release 400 ms, then re-measure input 12. P1.
4. `00:00:06:00 to 00:00:09:12` Picture. Observed (input 2): the speaker's
   eyes are soft at the key word "Tuesday"; focus sits on the cup. Why:
   soft eyes on the claim feel less sincere. Change: use take R015, whose
   eyes are in focus, for 00:00:06:00 to 00:00:09:12. P1.
5. `00:00:10:00 to 00:00:16:00` Pacing. Observed (input 3): one shot, 6.0
   s (the courier handover); the format's rate is a change every 2 to 3
   s. Why: attention drops after about 3 s with nothing new in a short
   vertical video. Change: cut at 00:00:13:00 and insert S003 (steam
   close-up) from 00:00:13:00 to 00:00:14:12. P1.
6. `00:00:16:00 to 00:00:16:02` Picture. Observed (input 10, confirmed by
   input 3): a shot of 2 frames, under the 3-frame default, at
   00:00:16:00. Why: a flash frame looks like an error. Change: delete the
   2-frame shot and close the gap by ripple. P1.
7. `00:00:22:12 to 00:00:23:12` Colour. Observed (input 7): shots 5 and 6
   differ in white balance by about 380 K and in face luma by 8 per cent.
   Why: the cut shows a jump as if the light changed mid-sentence. Change:
   warm shot 6 by 380 K and lower its gain by 0.92, to match shot 5 within
   150 K and 3 per cent. P1.

### P2

8. `00:00:08:00 to 00:00:12:00` Titles. Observed (title sheet, input 2): the
   Arabic name card's box bottom is at y 1280; the vertical-ad margins leave y
   1248 as the limit on a 1080 x 1920 canvas. Why: the platform's buttons cover
   the name. Change: move the box up to y 920 (title sheet T01, bottom edge
   1240). The Arabic lettering and shaping are `automated check`. P2.
9. `00:00:10:00 to 00:00:10:08` Sound. Observed (input 5, clicks): a
   click at 00:00:10:02 at the audio edit. Why: a pop at the join is
   likely to be heard on headphones (`viewer-or-check`). Change:
   crossfade 4 ms across the edit at 00:00:10:02. P2.
10. `00:00:20:00 to 00:00:23:00` Colour. Observed (input 7): the brand
    blue in the uniform reads 14 degrees from the reference hue after the
    look. Why: the uniform no longer matches the logo. Change: restrict
    the look's secondary to the uniform's hue range and set its
    saturation factor to 1.0 there. P2.
11. `00:00:20:00 to 00:00:26:00` Pacing. Observed (input 11): four pauses
    of 0.8, 1.0, 1.0 and 1.0 s between phrases (3.8 s in all); the cut
    runs 33.0 s against 30. Why: the voice sounds hesitant and the piece
    overruns. Change: trim each pause to 0.2 s, which saves 3.0 s and
    closes the overrun. P2.
12. `00:00:26:00 to 00:00:30:00` Structure. Observed (input 1, frames):
    the ending asks twice ("order now" and "link in bio") with two cards.
    Why: two calls to action compete and neither is remembered. Change:
    remove the second card and keep "Roasted Monday. At your door
    Tuesday." with the logo. P2.

## Quality gate

- Every note has a range, an input or `viewer-or-check`, a reason for
  the viewer, a change with numbers and a priority.
- The notes are sorted by priority, then by timecode.
- No note asks the editor to guess ("make it punchier" is not a note).
- Re-check the cut after the changes (scoring-sheet.md) and re-run the
  failed items of final-check.md.

## Failure modes

- A note with no evidence: the editor argues; cite the input.
- Several changes in one note: split it.
- Notes that rewrite the brief: send those to the creative director.

## Choosing

- A cut near sign-off: priority-ranked notes tied to the final check;
  an early rough cut needs fewer, structural notes, not frame-level ones.
- A note about sound or motion the agent cannot measure: write
  `viewer-or-check`, never a taste word; a measurement beats a viewer
  when they disagree, and the note says so.
- A client's own comment: restate it as a change with a range and a
  value, then ask which of the two readings was meant when it is unclear.
- Several notes touching one shot: merge them into one change so two
  edits do not fight.
- Never send "fix the sound" or "make it faster": give the value and the
  range, or the note is not ready.
