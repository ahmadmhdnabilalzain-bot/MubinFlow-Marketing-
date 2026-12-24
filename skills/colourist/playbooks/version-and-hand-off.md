# Playbook: version and hand off

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

## Trigger

You finish a grade or revise one; the Film Editor, a quality reviewer
or another engine needs the files.

## Inputs

Project files, CDL and LUT files, the sheet, the `grade-pass`.

## Steps

1. Name every file: `<client>_<film>_<shot>_cdl_v<n>.json`,
   `<client>_<look>_<in>_to_<out>_v<n>.cube`, sheet
   `<client>_<film>_grade-sheet_v<n>.png` [judgment]. Done when no
   file is called "final".
2. Store CDL and LUT files in the project's grade folder; reference
   them by path and version in the pass (cdl-and-lut-discipline).
3. Save the project and export the stills used for the sheet. Done when
   another person could rebuild the grade from the folder.
4. Write the pass; version it `v<n>` with the date; a changed pass is a
   new version, the old one is marked superseded.
5. Hand the pass to the Film Editor with the graded master. A quality
   reviewer reads the pass and the sheet.
6. Keep reference frames and the look for the series (a new film of the
   same client starts from them).

## Decision points

- A change after sign-off of the film: it is a new version of the pass
  and a new `video-deliverable` step; never an edit in place.
- The editor wants a regrade for a platform: refuse; the export differs,
  the grade does not, unless the safe area hides a key colour.
- Counting what to re-review after a change (a swapped shot, a re-cut,
  an edited node): the set is the changed or new shots, plus the shot
  on each side of every changed cut, plus every shot sharing a node,
  LUT or look version with a changed shot. Write the number as one
  total and list the ids; list the rest as "not re-reviewed" with the
  reason. Never count the changed shots alone and add neighbours in
  prose: the number and the list must agree. Reason: a grade is judged
  at the cut and through shared nodes. Worked case, invented: nine
  shots, S1 to S9. Insert S5 is swapped for S5b; S5b carries node N3,
  which is edited and is also used by S2 and S8. Re-review S5b
  (new), S4 and S6 (each side of the changed cut), S2 and S8 (share N3):
  5 shots, S2, S4, S5b, S6, S8. Not re-reviewed: S1, S3, S7, S9
  (unchanged, no shared node, no changed cut). If the N3 edit moves S2
  or S8 beyond the tolerance, their cuts have changed too and S1, S3,
  S7 and S9 join: say so, and total 9.
- Another engine must reproduce: send CDL and LUT, plus a test chart
  render for comparison.

## Quality gate

Files named; paths resolve; rebuild test passes; the pass's version
and status are set.

## Output

Files in the grade folder and the `grade-pass`.

## Failure modes

- A project file with relative links that break on another machine.
- A LUT edited in place.
- Two versions both marked current.

## Effort

15 minutes.

## Choosing

- A change after the film is signed: a new version of the pass and a
  new `video-deliverable` step. Not an edit in place.
- A swapped shot or re-cut: re-review the changed shots, the shot on
  each side of each changed cut and every shot that shares a node,
  LUT or look version. Not the changed shot alone.
- An editor who wants a regrade for a platform: refuse; the export
  differs. Not a second grade.
- Files for another engine: the CDL, the LUT with its space named, and
  the pass. Not the project file alone.

Traps: a count that does not match its list; a LUT with no space
named.

Reopen if: the engine or edition changes.
