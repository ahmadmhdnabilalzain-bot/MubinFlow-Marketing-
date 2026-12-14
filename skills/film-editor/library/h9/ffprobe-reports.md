# Framework: reports from ffprobe beyond the basic probe

Verified: 2026-12-14

## When to use

Use it after the basic probe in [ffprobe](../../../ffmpeg/analysis-ffprobe.md),
when the question is about frames or packets: is the rate really
constant, where are the keyframes, how many frames came out. Run here
(14 Dec 2026): FFmpeg 6.1.1 `ffprobe`.

## Frames, packets and counts

`-show_frames` prints a section per frame, `-show_packets` one per
packet, `-read_intervals` limits the read (`%+2` reads the first 2 s)
[S7612]. `-count_frames` and `-count_packets` decode or read to the end
and fill `nb_read_frames` and `nb_read_packets`.

Rule: when a count matters (a frame-accurate cut, an archive check),
count; never trust `nb_frames` from the container alone.
Starting point: `ffprobe -v error -count_frames -select_streams v:0
-show_entries stream=nb_read_frames -of csv=p=0 in.mp4`.
When to depart: a long file; read an interval, or sample the first and
last 10 s, and say it was a sample.
Trap: counting is a full decode; on a feature-length file it costs
minutes.

Run here: the 7 s test clip counted 175 frames and 175 packets, equal to
25 fps for 7 s.

## Is the rate constant?

Print each frame's `pts_time` and count the gaps between neighbours.
Run here on a clip built to change rate at the 1 s mark: the stream
header said `r_frame_rate` 30/1 and `avg_frame_rate` 600/29 (20.69), with
60 frames; the gaps were 0.0333 s 30 times and 0.0667 s 29 times.
A constant-rate file gives one gap value. Two values mean a variable
rate; the header `r_frame_rate` is only the base. See
[timestamps](../../../ffmpeg/timestamps-and-variable-frame-rate.md).
Rule: two gap values, or `r_frame_rate` unlike `avg_frame_rate`, means
convert to a constant rate before the cut.

## Keyframes and pictures

`-show_entries frame=pict_type` gives I, P and B per frame. Run here on
the 7 s clip: one `I` in the first 50 frames, 15 `P`, 34 `B`; so a copy
cut is only exact at frame 0. Count the `I` frames over the file to know
where copy cuts can land.

## A report a person can read

```sh
ffprobe -v error -show_format -show_streams -of json in.mp4 > probe.json
```

keep it beside the file; fields worth a line in a log: `codec_name`,
`profile`, `pix_fmt`, `width`, `height`, `sample_aspect_ratio`,
`field_order` (the test clip said `progressive`), `r_frame_rate`,
`avg_frame_rate`, `color_range`, `duration`, `bit_rate`.
Run here: a 7 s clip gave `duration=7.000000`, `size=293049`,
`bit_rate=334913`, SAR 1:1, DAR 16:9.

## Choosing

- Header probe: fits an inbox check of 50 files; does not fit a
  frame-accurate job, because it reads the header only.
- Frame-gap report: fits any file that came from a phone, a screen
  record or a generator; why not on a clean ProRes master: the answer is
  already constant and it costs a full read.
- Count: fits archive and conform checks; why not as a routine on every
  proxy: the cost grows with length.
- Nearest alternative, a MediaInfo report: fits a quick human view; why
  not for scripts: ffprobe has the machine formats (JSON, CSV).
