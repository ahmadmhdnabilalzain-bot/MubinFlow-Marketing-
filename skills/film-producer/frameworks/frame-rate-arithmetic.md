# Frame rate and timebase arithmetic

Read to convert a shot rate to a playback rate, to count frames in a
runtime, to size a conform, and to read a file's frame rate. Source
[S38807] (FFmpeg rate abbreviations, read 2026-12-14) is in
[sources](../sources.md). Pure arithmetic is marked [arithmetic];
practice not opened today is marked [judgment].

## Exact rates

| Name | Exact ratio | Decimal | Frame length |
|---|---|---|---|
| film | 24/1 | 24 | 41.667 ms |
| ntsc-film | 24000/1001 | 23.976024 | 41.708 ms |
| pal | 25/1 | 25 | 40.000 ms |
| ntsc | 30000/1001 | 29.970030 | 33.367 ms |

FFmpeg names the last four exactly so [S38807]; 50/1 and 60000/1001
follow the same rule [arithmetic]. UAE television runs at 25 fps
([format-and-look](format-and-look.md)); we make no broadcast master,
so the 25 fps cases below serve only a station's own sheet. Our films
run at 24 (cinematic) or 30 to 60 (5ai). 23.976 and 29.97 appear when
a delivery spec or a source asks for them.

## Rules first

1. Write a rate as a ratio, never as a rounded decimal. "23.98" in a
   plan is a defect: write 24000/1001.
2. A shot rate and a playback rate are different numbers. Slow factor =
   shot rate / playback rate. 100 fps played at 25 is 4x; 120 fps at 24
   is 5x; 120 fps at 23.976 is 5.005x [arithmetic].
3. A conform between rates changes the runtime or drops frames; the
   plan names which. Repeated frames are never used to reach a rate
   (5ai). Runtime change = old rate / new rate.
4. Frames in a runtime = seconds x rate, rounded to a whole frame. Say
   whether the plan counts the first or last frame.
5. One rate for the whole film: [format-and-look](format-and-look.md).

## Worked cases

1. **25 played as 24** (slowing by playing the frames at the lower
   rate): runtime x 25/24 = x 1.0417. A 30 s spot becomes 31.25 s
   (750 frames / 24) [arithmetic]. Audio must be stretched by the same
   factor or the voice drops by 0.71 semitone (12 x log2(24/25) =
   -0.706) [arithmetic].
2. **24 played as 24000/1001**: runtime x 1.001. One hour becomes
   3,603.6 s: 3.6 s longer. A 30 s film is 30.03 s [arithmetic].
3. **Frames in 30 s at 24000/1001**: 30 x 24000/1001 = 719.28. A clip of
   720 frames lasts 720 x 1001/24000 = 30.03 s; 719 frames last 29.99 s.
   Neither is 30.000 s: a delivery spec that says "30 s exactly" is met
   to the nearest frame, and the plan says which side [arithmetic].
4. **Timecode against real time**: 30000/1001 played at "30" timecode
   runs 3.6 s behind the clock per hour, 108 frames. Drop-frame
   timecode skips 2 frame numbers each minute except each tenth minute:
   2 x (60 - 6) = 108 per hour; it renames frames, it drops no picture.
   It applies to 29.97 (and 59.94, at 4 numbers); 23.976 and 25 have
   no drop-frame form [arithmetic; SMPTE 12 itself not opened: judgment].
5. **100 fps slow motion cut into a 25 fps film**: 100 / 25 = 4x; a
   0.5 s action takes 2 s; 2 s of screen time needs 200 recorded frames.
   At 120 fps and 24 playback: 5x [arithmetic].
6. **Generated clip at 24 into a 25 fps master**: conform by speed
   change (play the 24 frames at 25: runtime x 24/25 = 0.96, an 8 s
   clip becomes 7.68 s), never by frame repeat (5ai). With dialogue
   also time-correct the audio [judgment].

## The timebase of a file

- A file stores each frame's time as a count of ticks of a timebase.
  At 24000/1001 a common timescale is 24000 and the frame duration is
  1001 ticks [judgment: container habit]; at 25 fps the timescale
  25 or 12800 is seen with a duration of 1 or 512 ticks.
- The container's "r_frame_rate" is the lowest rate every timestamp
  fits; "avg_frame_rate" is frames / duration. They match for a
  constant-rate file; a gap means variable rate, common for phone
  clips: conform before cutting. Probe command: step 3 of the
  [offload routine](../library/money-development/set-safety-and-offload.md).

## Checks

1. Every rate in the plan is a ratio from the table or a stated
   source rate. Done when no rounded decimal appears.
2. Every shot rate row has a playback rate and its slow factor. Done
   when each slow-motion row shows the factor.
3. Every conform names the runtime change or the dropped frames (never
   repeated ones), and the audio treatment. Done when the audio line is there.
4. Every "exact length" is stated to the frame with its side. Done
   when the frame count is on the row.
