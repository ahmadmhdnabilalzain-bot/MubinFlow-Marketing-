# Checklist: passes and lock

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

When taking in the grade, sound and composite passes. Each item passes
or fails on evidence.

## Lock
1. The `rough-cut` is signed off and its version is named in each pass.
   Evidence: the three version lines.
2. The lock list exists in frames and matches the timeline. Evidence: the
   list and the timeline's clip table.
3. The review copy has burned timecode and is marked never delivered.

## Each pass
4. `grade-pass`: every shot id in the lock list has a row; the CDL or LUT
   is by reference; the consistency sheet is present. Evidence: rows.
5. `grade-pass`: the join pairs still match after the grade. Evidence: the
   last and first frame at each join, looked at.
6. `sound-pass`: stems start at frame 0 and end at the last frame.
   Evidence: stem lengths in frames.
7. `sound-pass`: loudness and true peak are measured, and measured
   again on the export; the two agree within 0.5 LU
   (a level match, not QC; broadcast QC is +-0.2 LU, S40203 in
   sound-designer). Evidence: both
   numbers.
8. `sound-pass`: the voice words equal the approved copy; the voice
   asset is the accepted one. Evidence: the string comparison.
9. `composite-pass`: each shot has before and after by reference, the same
   in, out and length as the lock list. Evidence: frame counts.
10. `composite-pass`: edges, shadows and grain look like their neighbours
    at full size. Evidence: stills.
11. No pass moved picture. Evidence: total frames equal the lock.

## After taking in
12. The first 48 frames, the turn and the end are looked at again with
    the passes on. Evidence: stills.
13. A pass that wants a picture change is classed as a change after lock
    ([change after lock](../playbooks/change-after-lock.md)). Evidence: the
    request and its class.
14. Each pass has a recorded result: accepted, accepted with notes or
    returned with frames.

## Choosing

- **Check the lock first**, then each pass against the lock list, then
  the film after taking the passes in.
- **A pass that disagrees with the lock** is a change after lock, not a
  fix: see [change after lock](../playbooks/change-after-lock.md).
