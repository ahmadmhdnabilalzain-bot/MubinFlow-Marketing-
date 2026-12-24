# Timestamps and variable frame rate

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: audio that drifts from picture, a clip that plays at the
wrong speed, dropped or duplicated frames, a phone or screen
recording with uneven timing, and any time a frame count is in doubt.

## The two numbers that disagree

`r_frame_rate` is the lowest rate that holds every timestamp;
`avg_frame_rate` is frames divided by time. A constant-rate file
shows the same number in both; a variable-rate file does not [S5][S25].

```sh
ffmpeg -i in.mp4 -vf "select='not(between(n,20,29))'" -fps_mode \
  passthrough -an -c:v libx264 -crf 20 vfr.mp4
ffprobe -v error -select_streams v:0 -show_entries \
  stream=r_frame_rate,avg_frame_rate,nb_frames -of csv=p=0 vfr.mp4
```

The probe prints `25/1,24/1,240`: an `r_frame_rate` of 25, an
`avg_frame_rate` of 24 (240 frames over 10 s) and 240 frames; ten frames were
removed and
their timestamps left a gap. The file plays at the right speed but
has no fixed rate.

Rule: probe both rates on every source. If they differ, the source is
variable-rate and must be made constant before it is cut, joined,
mixed or captioned [judgment].

## Making it constant

```sh
ffmpeg -i vfr.mp4 -vf fps=25 -fps_mode cfr -c:v libx264 -crf 18 cfr.mp4
ffprobe -v error -select_streams v:0 -count_frames \
  -show_entries stream=r_frame_rate,avg_frame_rate,nb_read_frames \
  -of csv=p=0 cfr.mp4
```

The probe prints 25/1, 25/1 and 250 frames: the `fps` filter filled
the gap by repeating the previous frame, so duration and sync are
kept [S2]. Repeated frames are not a way to reach the timeline rate:
use this for a held or paused screen, and interpolate or refuse moving
footage (frame-rate-conversion.md) [judgment]. `-fps_mode` replaces
the older `-vsync` and has the values
`passthrough`, `cfr`, `vfr` and `drop` [S1].

Default: `fps=<target>` in the filter chain plus `-fps_mode cfr`.
Depart when: the gap is a real dropout the client wants gone (a
screen recording that paused): trim the dead part first, then
convert; filling a dead second with a repeated frame hides the
fault.
Trap: leaving `-fps_mode` unset. The default `auto` picks `cfr` or
`vfr` by what the muxer supports, so the same command can give a
constant-rate file in one container and a variable one in another
[S1]. Set it.

## Audio sync

Audio sync drifts when an audio stream is a few ms short or long per
segment, or a source has gaps. Repair with `aresample=async=1`, which
stretches or pads audio to match the timestamps [S9]:

```sh
ffmpeg -i in.mp4 -af aresample=async=1:first_pts=0 -c:v copy \
  -c:a aac synced.mp4
```

Rule: use `async=1` only to fix small drift (under about 50 ms in a
minute [judgment]); a large error means the wrong source rate or a
cut at a bad place, and stretching hides it.

Measure sync at three points (start, middle, end) in the output: take
a transient in the audio and the matching visual event, and compare
their times. The agent can measure the audio peak time and a frame
counter but must not claim a lip sync is natural; a viewer judges
that (judging-an-ffmpeg-output.md).

## Timestamps after a cut

- Input `-ss` resets timestamps to zero; output `-ss` keeps them.
  `-copyts` keeps the original ones, useful when a later step needs
  them [S10][S1].
- `-avoid_negative_ts make_zero` shifts a copy cut so that none is
  negative; `make_non_negative` keeps the offset between streams [S1].
- `setpts=PTS-STARTPTS` and `asetpts=PTS-STARTPTS` zero a branch in a
  graph. A branch not zeroed is the cause of nearly every concat or
  overlay that hangs (filtergraphs.md).

```sh
ffmpeg -ss 3 -i in.mp4 -t 2 -c copy -avoid_negative_ts make_zero z.mp4
ffprobe -v error -show_entries format=start_time -of csv=p=0 z.mp4
```

## Speed changes

`setpts=0.5*PTS` plays the picture at double speed; audio needs
`atempo=2`; for a large factor chain two instances, for example
`atempo=sqrt(3),atempo=sqrt(3)` for 3 times [S2]. Retime audio and video by the
same factor or
sync is lost.

```sh
ffmpeg -i in.mp4 -filter_complex \
  "[0:v]setpts=0.5*PTS[v];[0:a]atempo=2[a]" -map "[v]" -map "[a]" \
  fast.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 fast.mp4
```

The duration is 5.08 s here. A slowed clip needs frames made up:
frame-rate-conversion.md.

## Interlaced and odd sources

A source flagged interlaced (`field_order` tt or bb) is deinterlaced
with `yadif` before scaling; a progressive file treated as interlaced
loses half its vertical detail [S25][judgment]. Probe `field_order`;
`progressive` means leave it.

## Decision rules

- Rule: probe, convert to constant rate early, then everything else.
- Default: one constant rate per job: 24 cinematic, 30 to 60
  otherwise [judgment].
- Depart when: a phone clip at 29.97 joins other material: choose
  one rate for the job and convert once (frame-rate-conversion.md).
- Trap: trusting the container duration. Count frames
  (`-count_frames`) and compare with duration times rate.

## Advanced: a measured VFR file (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`. A true variable-rate file was
made from the bench source by keeping frames 0 to 99 and every
fifth frame after, with their original timestamps. Probe and
conversions [S13900]:

- The probe reported `r_frame_rate=25/1` and `avg_frame_rate=
  1625/119` (13.66): when the two differ, the file is VFR.
- `vfrdet` printed `VFR:0.007752 (1/128) min: 512 max: 2560`.
- `-fps_mode cfr` gave 249 frames (duplicates), 9.96 s;
  `vfr` and `passthrough` kept 130 frames, 9.52 s; `-r 25` gave 249.
- So a CFR conversion adds frames and keeps the real timeline;
  passthrough keeps the file's own timestamps.

Rule: convert a screen recording or phone clip to CFR at the start
of the pipeline, once, at the project rate (frame-rate-
conversion.md). Never mix VFR sources in a `concat`.

Trap: counting frames to check duration on a VFR file; count the
duration from `format=duration`, and the rate from the timestamps.

## Choosing

- Screen recordings and phone clips going into an edit: `-fps_mode
  cfr` at the project rate; not passthrough, which gives editors
  uneven timing and audio drift.
- A file to be archived exactly as shot: passthrough or copy; not
  a conversion.
- Detecting the problem across a folder: `vfrdet` or the
  `avg_frame_rate` against `r_frame_rate` comparison; not file
  names.
