# Playbook: version and hand off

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
