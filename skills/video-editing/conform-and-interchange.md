# Conform and interchange

Read when fixing frame rates, handing over a timeline, relinking media
or renaming files. Folder layout, naming and backups are in
media-management.md. Inputs: file data (input 6): frame rate, scan,
variable or constant rate, timecode. Numbers are starting points.
[judgment]

## Frame rates

- Set the project to the delivery frame rate and convert outliers once.
  Never drop a different-rate clip on the timeline and let the editor
  guess.
- **23.976 and 29.97**: the fractional rates are 24 x 1000/1001 and 30 x
  1000/1001, used by NTSC-descended broadcast and many cameras and
  phones. They are different frame rates from 24 and 30; the 0.1 per
  cent difference drifts a frame every 41.7 s (for 24 against 23.976)
  and breaks sync over a long take. State exactly which is in use in
  the delivery sheet. [judgment]
- **Drop-frame timecode** exists to keep clock time with 29.97; it skips
  frame numbers (not frames) at set minutes. A project in 29.97 shows
  drop-frame with semicolons (00:01:00;02). Use non-drop for 23.976, 24,
  25 and 30. Mixing the two makes timecodes disagree by up to 3.6 s per
  hour. [unverified]
- **Variable frame rate (phone clips)**: first make the clip constant
  at its own rate (a 30 fps average becomes constant 30), at ingest, with
  a tool that duplicates or drops whole frames (a "constant frame rate"
  conversion in a code-driven renderer). [S24] Cost: one re-encode, so
  convert from the original, keep the original, and check for dropped
  frames by comparing durations. Only then, if the project is another
  rate, choose a deliberate named conversion (for example 30 to 24 by
  frame dropping, or by optical-flow retiming) and accept its cost.
  Converting straight to 24 drops frames unevenly and judders, the fault
  diagnosis-picture.md names. Frame blending softens motion and is
  avoided unless the speed change is small.
- One rule for a clip at a different frame rate: convert it once, at
  conform, to the project rate with its own timing kept, and place only
  the converted clip on the timeline. Check the converted file's frame
  count against the expected (duration times project rate).

## Interchange files

- **XML**: describes clips, in and out points, simple effects and
  markers; moves between most editors, with limits on effects.
- **AAF**: carries picture and sound metadata and is used for sound
  hand-offs to a mixer.
- **OTIO** (OpenTimelineIO): an open interchange for cuts and tracks,
  used by pipelines and code. [unverified]
- Say in the hand-over which one was exported, from which application
  and version, and which effects were baked (rendered) and which are
  live.
- A test import on another machine is part of the hand-over.

## Conform

To conform is to rebuild the finished cut on the highest-quality media
from the edit made on proxies or lower-quality copies. Procedure:
1. Export the cut as an interchange file or an EDL
   (artifacts-picture.md) from the proxy project.
2. Relink to the originals by file name, timecode and reel or clip id.
3. Verify each event: the source start timecode matches, the frame
   count of each event matches the EDL, and the total duration matches.
   Done when no event differs by a frame and no clip reports missing.
4. Re-apply or re-check effects that did not travel (speed, crops,
   titles), then grade and finish on the originals.

## Renaming and checksums

- Checksum first, rename second. Copy the card, compare checksums with
  the source, then rename. Record the original name beside the new one in
  the ingest log, so a relink to a vendor copy is possible. [S29][judgment]
- Never rename after the first edit or relink; links use names.
- Keep the log (original name, new name, checksum) in `00_brief`.

## Relink checks without pixel comparison

Frames from two encodes never match pixel for pixel. Compare instead:
frame count, duration, frame rate, start timecode, resolution and
audio channel count of the proxy against the original; a spot check is
the same value read at the first, middle and last frame. Done when all
agree.

## Failure modes

- A timeline built on 29.97 and delivered as 30: a slow drift against
  sound.
- Relinking by name when two cards produced the same clip name: use the
  reel id and timecode.
- Interchange that silently drops speed changes: list them and re-check.

## Rates worked out, and a choice (2026-12-14)

- 24000/1001 is 23.976024 frames a second; 30000/1001 is 29.970030. Playing
  23.976 material as 24 runs 0.1 per cent fast: 3.6 s over an hour, and
  one frame in about 41.7 s as written above. Treat a delivery that says
  "24" and a file that is 23.976 as a mismatch to resolve, not a rounding.
- A timeline at the wrong rate retimes every clip and shifts the audio
  unless the audio is stretched the same ratio: measure the audio duration
  against the picture duration after export; they must match within a frame.
- Check a file's rate and whether it is constant with
  `ffprobe -show_entries stream=r_frame_rate,avg_frame_rate`: if the two
  differ, the clip is variable rate and needs converting first
  (phones often are).

## Choosing

- Social delivery: one constant rate for the timeline (the platform's
  usual 25 or 30); convert odd source rates once, at the start.
- A broadcast spot: the broadcaster's rate, named in the spec; never
  decide it for them.
- Mixed sources (24, 25, 30, 60): choose the rate of the majority or of the
  delivery, and convert the others with frame blending or optical flow only
  where motion is slow; otherwise accept judder rather than ghosting.
- Interchange to another editor: XML or EDL with the same rate and
  timecode base; verify by relinking one clip before sending all.
