# Feedback notes

Read when reviewing a cut and returning notes to an editor, a person or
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
says `viewer-or-person`.

Fields per note:
- `n`: note number.
- `range`: `HH:MM:SS:FF to HH:MM:SS:FF` at the cut's frame rate.
- `observed`: what was seen, with the input it came from (one of the
  fourteen in inputs.md, or `viewer-or-person`) and a value.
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
`viewer-or-person`; where a measurement and the viewer disagree the
measurement wins and the note says so. Arabic lettering notes always say
`person to confirm`.

## Filled example (header)

```
Feedback notes  rim_c0142_vid_9x16_ar_v2  24 fps  reviewer: agent
Score sheet: total 79 of 110; lines below 6: Pacing 5, Sound 5.
Decision: return with notes. P1: 4  P2: 5  P3: 3
```

## Twelve model notes

### Pacing
1. `00:00:12:00 to 00:00:18:00` Observed (input 3): one shot, 6.0 s; the
   format's rate is a change every 2 to 3 s. Why: attention drops after
   about 3 s with nothing new in a short vertical video. Change: cut the
   shot at 00:00:14:12 and insert S003 (the steam close-up, 1.5 s) over
   00:00:14:12 to 00:00:16:00. P1.
2. `00:00:20:00 to 00:00:26:00` Observed (input 11): 4 pauses of 0.8 to
   1.1 s between phrases. Why: the voice sounds hesitant and the
   cut runs 3 s over the 30 s target. Change: trim each pause to 0.2 s and
   keep the pause before "Tuesday". P2.

### Structure
3. `00:00:02:12 to 00:00:10:00` Observed (input 1): the claim "We roast on
   Monday and we ship on Tuesday" arrives at 00:00:02:12, but the proof
   shots of the bag and courier come 11 s later. Why: the viewer hears a
   claim with nothing to believe it for 11 s. Change: move the courier
   handover (S006, 6 s) to follow the claim at 00:00:10:00 and cut the
   second repetition of the claim. P1.
4. `00:00:26:00 to 00:00:30:00` Observed (input 1, frames): the ending
   asks twice ("order now" and "link in bio") with two cards. Why: two
   calls to action compete and neither is remembered. Change: keep "Roasted
   Monday. At your door Tuesday." and the logo; remove the second card. P2.

### Picture
5. `00:00:06:00 to 00:00:09:12` Observed (input 2): the speaker's eyes are
   soft at the key word "Tuesday"; focus sits on the cup. Why: soft eyes
   on the claim make it feel less sincere. Change: cover the line with
   S003 from 00:00:06:12 to 00:00:09:00 (an L-cut of the voice, 8 frames)
   or use take R015, whose eyes are in focus. P1.
6. `00:00:01:00 to 00:00:02:00` Observed (input 10): a shot of 2 frames at
   00:00:01:10 (a flash frame); input 3 confirms. Why: a flash looks
   like an error. Change: delete the 2-frame shot and close the gap by
   ripple. P1.

### Colour
7. `00:00:12:00 to 00:00:14:12` Observed (input 7): shots 03 and 04 differ
   in white balance by about 380 K and in face luma by 8 per cent. Why: the
   cut shows a jump as if the light changed mid-sentence. Change: warm shot
   04 by 380 K and lower its gain by 0.92 to match shot 03 within 150 K and
   3 per cent. P1.
8. `00:00:20:00 to 00:00:23:00` Observed (input 7): the brand blue in the
   uniform reads 14 degrees from the reference hue after the look. Why: the
   uniform no longer matches the logo. Change: restrict the look's
   secondary to the uniform's hue range, saturation factor 1.0 on that
   hue. P2.

### Sound
9. `00:00:05:00 to 00:00:09:00` Observed (input 12): the voice-to-music
   gap is 8 dB while speech is present (target 12 to 18). Why: the music
   masks "Monday" on a phone speaker. Change: duck the music a further 6
   dB with attack 80 ms, release 400 ms; re-measure input 12. P1.
10. `00:00:10:00 to 00:00:10:08` Observed (input 5): a click at
    00:00:10:02 at the audio edit. Why: a pop at the join is heard on
    headphones. Change: crossfade 4 ms across the edit at 00:00:10:02. P2.

### Titles
11. `00:00:04:00 to 00:00:05:00` Observed (title sheet, input 2): the
    claim title "Three dates to remember" holds 1.0 s; its reading time
    is 1.3 s (English) and 1.2 s (Arabic), so the shared hold is 1.8 s
    (rhythm-by-format.md). Why: the viewer cannot read it. Change: extend
    the out to 00:00:05:21 (45 frames) and shorten the next shot by the
    same. P1.
12. `00:00:08:00 to 00:00:12:00` Observed (input 2): the Arabic name card
    sits 40 px lower than the safe zone allows and overlaps the interface
    area. Why: the platform's buttons cover the name. Change: move the box
    up to y 940 (title sheet T01); lettering and shaping `person to
    confirm`. P2.

## Quality gate

- Every note has a range, an input or `viewer-or-person`, a reason for
  the viewer, a change with numbers and a priority.
- The notes are sorted by priority, then by timecode.
- No note asks the editor to guess ("make it punchier" is not a note).
- Re-check the cut after the changes (scoring-sheet.md) and re-run the
  failed items of final-check.md.

## Failure modes

- A note with no evidence: the editor argues; cite the input.
- Several changes in one note: split it.
- Notes that rewrite the brief: send those to the creative director.
