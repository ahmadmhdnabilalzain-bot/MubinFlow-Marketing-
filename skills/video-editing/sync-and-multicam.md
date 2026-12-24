# Sync and multicamera

Read when picture and sound were recorded apart, or several cameras
filmed one scene. Inputs: file data with start timecodes and offsets
(input 6), measured offset (input 9), slate and take numbers on the
call sheet. Lip sync by eye is `viewer-or-check`. Numbers are
starting points. [judgment]

## Two-system sound

Two-system means a camera and a separate recorder. The scratch sound
from the camera exists only to match the two.

1. Check the recorder file's sample rate matches the project (48 kHz).
   Done when file data shows 48 kHz or the file has been converted
   once (sound-finishing.md).
2. Match by timecode where both devices carry the same source of
   timecode; confirm with one clap. Done when the measured offset
   (input 9) is within 1 frame.
3. Without timecode, match by waveform: align the recorder track with
   the camera's scratch track by correlation. Done when the detector
   reports a single clear peak and a measured offset.
4. Without either, use a slate or hand clap: the frame of the clap
   closing, and the transient on the sound, set the offset. Both must
   be seen on a frame and a waveform; mark `viewer-or-check`.
5. Check for drift: measure the offset at the start and again at the end
   of the take. A change of more than 1 frame over 10 minutes means
   clock drift; stretch the sound by the ratio, or re-sync in pieces.
   [judgment]

One tolerance: offset within 1 frame of the project frame rate (42 ms
at 24 fps, 33 ms at 30 fps); over 1 frame is a fail. [judgment] Sound
ahead of picture is the more noticeable error [judgment], so when an
offset is doubtful leave sound at zero or slightly late, never early.

## Slates and numbers

- Every take carries a scene number, a take number and a roll or file
  id, spoken or on a slate, and logged in the selects log
  (artifacts-picture.md).
- Scene 4 take 2 is written `sc4 tk2`; pick-ups add a letter (`sc4A
  tk1`). Wild tracks (sound recorded with no picture) are marked `WT`
  with the location and are logged like clips.
- Timecode: all devices on one master at start, jam-synced; log the
  frame rate and whether drop-frame is in use (conform-and-
  interchange.md).

## Several cameras on one scene

1. Sync all cameras to the recorder's sound; set A as the reference.
   Done when the clap or a transient lines up within 1 frame on each.
2. Make a multicamera clip or a nested timeline per scene; cut angles
   live, then refine.
3. Keep the same sound for the whole take; picture changes, sound
   does not, except where an L-cut is planned.
4. Match camera colour before cutting angles in a scene
   (colour-correction.md) so each switch does not jump.
5. Cut to the speaker on the first word, or on the breath before it;
   reaction cut-aways go on pauses and laughs.
6. A camera with a different frame rate is converted once, not on the
   timeline (conform-and-interchange.md).

## Detecting problems

- Measured offset (input 9): more than 1 frame is a fail; the value and
  the clip id are the evidence.
- A clip with no start timecode and no clap: `not checked: sync`.
- Audio longer or shorter than its video by more than 1 frame over a
  clip: drift or a dropped frame; compare durations in file data.

## Failure modes

- Syncing to a scratch track that was recorded at a different delay by
  a wireless device.
- Fixing a drifted clip by moving it once: it will be wrong again later.
- Different frame rates between cameras and the project: pulldown or
  retiming errors show as judder.

## A measured offset, run here (2026-12-14)

A script check with numpy 2.5 and FFT cross-correlation, 48 kHz, on
synthetic band-limited noise (not speech): the camera track was built 0.137 s
late, at 30 per cent level, with added noise at 20 per cent. The found
offset was 0.137000 s (6,576 samples), exact to the sample; a frame at
25 fps is 0.040 s, so the method is far finer than the frame. Real speech
in a noisy room correlates less cleanly: take the peak only if it stands
well above the next one, and report the ratio.

Drift: a 0.01 per cent clock difference (100 parts per million) moved the
offset by 0.4 ms in 4 s of audio. Scaled, 100 ppm is 0.36 s an hour, 9
frames at 25 fps. Measure the offset in the first and last two seconds of
every long take; a shift over 1 frame (0.04 s at 25 fps) means stretch the
sound by the ratio, not slide it once.

## Choosing

- Camera scratch audio exists: cross-correlate it with the recorder; a clap
  is the backup, not the method.
- No scratch audio: a clap or slate; check the end as well as the start.
- A take over about 10 minutes from two devices: measure at start and end;
  re-sync in pieces if drift exceeds 1 frame.
- Many angles of one event: sync every angle to the one recorder, never
  angle to angle; errors add otherwise.
- Phone clips with variable frame rate: convert to constant rate first;
  syncing a variable-rate file drifts in the edit.
