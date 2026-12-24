# Playbook: a first assembly from detected shots

Verified: 2026-12-14

Brief to hand-in. Use it when a long source (an event recording, a
supplied library, a generated batch) must become a shot list and a first
assembly to refine.

## Brief

Write first: the source files; the shortest shot the cut may have; the
count wanted; what to drop (black, slates, repeats); who checks the list.

## Steps

1. Probe each source ([ffprobe reports](ffprobe-reports.md)); convert
   a variable rate to constant first.
2. Detect shots with the detector chosen in
   [scene detection](scene-and-shot-detection.md); write frame numbers.
3. Send the film to the watching step with the shot list.
4. From its note, strike false cuts and mark dissolves as ranges.
5. Rank shots by the brief (length, loudness, face share) with a script;
   write the picks as an `.otio` timeline or an EDL.
6. Render a draft and read its watching note whole.
Hand-in: shot list (CSV), watching note, `.otio`, draft render, the
detector and its threshold in the note.

## Quality gate

- Every boundary in the list was checked against the watching note.
- No shot is shorter than the minimum; dissolves are ranges.
- Total duration of the picks equals the target within one second.
- The note names the detector, threshold and minimum scene length.

## Choosing

- Auto-assembly: fits a pool of 50 or more shots with a clear selection
  rule; does not fit a story edit, where order carries meaning.
- Manual log: fits under 20 shots; why not on a 4-hour recording: time.
- Detector and FFmpeg `select` for a quick count: fits a sanity check;
  why not as the log: no minimum length.

## Worked example (invented)

Falcon Stone Interiors, a Sharjah fit-out firm, supplies a 20 minute
walk-through of a villa with 60 clips on one file. The editor ran
`ContentDetector` with a minimum of 2 s at 25 fps and got 71 scenes; the
watching note showed 9 false cuts at light flicker, which the editor
struck,
leaving 62. For villa owners who doubt the joinery finish, to win a site visit,
a script picked the 12 longest steady joinery shots, 2 to 5 s each, for a 45 s
film; the first draft ran 44 s. A dissolve between two rooms
was logged as a range of 25 frames, not as a cut.
