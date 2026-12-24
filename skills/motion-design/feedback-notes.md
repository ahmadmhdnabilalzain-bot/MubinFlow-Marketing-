# Feedback notes on a motion piece

Verified: 2026-12-14

Read when reviewing a motion specification or a render and returning
notes to a designer or another agent. The form follows the
one used for cuts in video-editing (a note says where, what was
seen and from which input, why the viewer cares, what to change and how
urgent). Faults and their usual causes are in
[faults-and-diagnosis.md](faults-and-diagnosis.md); scores in
[scoring-sheet.md](scoring-sheet.md). Examples use the fictional Daleel
Home Care and Rimal Roastery.

## Definition and form

The form is that of video-editing `feedback-notes.md`: a numbered list
for one version, each note with `n`, `range` (`HH:MM:SS:FF to
HH:MM:SS:FF` at the piece's frame rate), `observed` (what was measured,
the input it came from, a value), `why`, `change` (as numbers and names)
and `priority` (`P1` fix before sign-off, `P2` fix unless the schedule
forbids, `P3` consider; a hard-gate fail is always `P1`). The rules there
hold: one note, one change; cite the input; no taste words without a
measure; end with the score sheet outcome; where a measure and the viewer
disagree the measure wins and the note says so; Arabic lettering notes
say `automated check`.

What motion adds:

- Give the frame numbers beside the timecode, for a renderer.
- Give the spec row id (`E09`) when a specification exists, and change the
  row before the render: a fix in the render alone returns the fault.
- A note on motion or feel cites the viewer's report (input 14) with its
  range and sureness, or says `viewer-or-check`; the status of an item
  is one of those in `inputs.md`.
- No note says "smoother", "snappier" or "more premium" without a value
  in frames, pixels or a curve.

## Header

```
Feedback notes  daleel-ac-same-day_9x16_en_v2  30 fps  reviewer: agent
Score sheet (md): 85 of 120, 71 per cent; lines below 6: 3, 4, 8.
Gates: none failed.
Decision: return with notes.  P1: 4  P2: 3  P3: 1
```

## Eight model notes

The piece is the specification in motion-specification.md, rendered
once; the side margin of the safe zone is 120 px.

### P1

1. `00:00:02:00 to 00:00:03:00` (f60 to 90) Hold. Observed (burst and
   difference series): hook lines leave at f60; their rest frame is f18.
   Visible hold 42 frames; reading time for 7 words is 62. Why: viewers
   cannot finish the line. Change: restore E04 and E05 to f84 to 90; the
   hold becomes 66 frames. P1.
2. `00:00:08:28 to 00:00:09:18` (f268 to 288) Overshoot. Observed
   (burst): the call-to-action peaks at scale 1.163 at f279; the button
   is 760 px so 884 px, leaving 98 px a side against 120. Why: the
   button crowds the edge and the platform's controls. Change: E16 was
   rendered with stiffness 100 and damping 10; set stiffness 200 and
   damping 20 as in the spec (overshoot 4.3 per cent, 793 px, 143 px
   margin). P1.
3. `00:00:06:10 to 00:00:07:10` (f190 to 220) Judder. Observed
   (difference series): `d` is 0 at f192, f197, f202, f207, f212: one
   repeat in five frames. File data: render 24 fps, export 30 fps.
   Why: the chips stutter. Change: render at 30 fps to match the spec
   canvas; re-export without conversion; re-run the series. P1.
4. `00:00:03:20 to 00:00:04:20` (f110 to 140) Brand. Observed (end frame
   against artwork): mean absolute difference 3.2 per cent over the
   logo box; limit 1 per cent. The logo holds at 103 per cent. Why: the
   mark is not as supplied. Change: E07 `to` is 100 per cent, not 103.
   P1.

### P2

5. `00:00:04:28 to 00:00:05:10` (f148 to 160) Strobing. Observed
   (burst): the claim line was rendered rising 240 px in 9 frames, so
   the largest step is 113 px, 10.5 per cent of the width, without
   blur. Why: the line stutters on a phone. Change: E09 is 24 px in 12
   frames per the spec; the largest step becomes 10 px. P2.
6. `00:00:05:00 to 00:00:08:00` (f150 to 240) Contrast. Observed (frames
   at f160, f200, f240): the claim text against the photo behind it is
   3.1 to 1, 3.4 and 2.9. Why: it is hard to read in sunlight. Change:
   place a bar at 70 per cent black opacity behind the claim, padding 0.4
   times the font size (video-editing `motion-numbers.md`), and
   re-measure to 4.5 to 1. P2.
7. `00:00:06:20 to 00:00:07:10` (f200 to 220) Choreography. Observed
   (burst): chip 2 begins 9 frames after chip 1 (spec: 3). Why: they read
   as two events instead of one group. Change: set E11 to start at f200,
   not f206. P2.

### P3

8. `00:00:00:00 to 00:00:11:00` (f0 to 330) Feel. Observed:
   `viewer-or-check`. The spec's spring is meant to read as friendly;
   whether 4.3 per cent overshoot does so at the button's size is a
   viewing call. Change: none yet; a blind model viewer looks at f268 to f290.
   P3.

## Quality gate

- Every note has a range, an input or `viewer-or-check`, a reason, a
  change with numbers and a priority; notes are sorted by priority, then
  by frame.
- After the changes, re-run the failed measures and every measure the
  change could touch.

## Failure modes

- A note that names a feeling and no number.
- A note that fixes the render when the specification row is wrong.
- Notes in seconds only: give frames.
- Ten changes in one note.
- Marking a fault `pass` because its input was not supplied: write
  `not checked: <input>`.

## Choosing

The picks are judgment. [judgment]

- Timecoded notes with an action: fit a review of a render that has a
  spec. Do not fit an early idea stage; use a two-candidate choice
  instead.
- A single priority note first (P1): fits any review; the rest follow
  in order of risk. A list sorted by timecode alone buries the one
  fault that blocks delivery.
- Notes written as a cause (what to change) against a symptom
  (what the viewer feels): write both, the symptom to be sure the
  fault is real and the cause to be actionable.
- Flash and caption faults: always P1 where a flash breach is
  possible [S12518].

Traps: a note that says "more dynamic"; a note with no timecode; a
note that changes the brief; two notes that fight each other
(faster and more calm).
