# ffprobe: reading a file as data

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: probing inputs and outputs, getting JSON for scripts, and
counting frames and packets.

## The default probe

```sh
ffprobe -v error -show_format -show_streams -of json in.mp4 \
  > probe.json
jq -r '.streams[] | [.index,.codec_type,.codec_name] | @csv' probe.json
```

It prints `0,"video","h264"` and `1,"audio","aac"`. `-of json` gives
a parseable result; `csv=p=0`, `flat` and `default=nw=1` are the
compact forms [S5]. The JSON feeds the spec checker in `scripts/`
(see [scripts](scripts/readme.md)).

Rule: probe every input before work and every output after it, and
keep the JSON beside the file.
Default: `-v error` so only real problems print.
Trap: relying on the container's summary for frame count and
duration; they can be estimated (below).

## Choosing fields

`-show_entries` picks fields: `stream=codec_name,width,height`,
`format=duration,bit_rate,size`, `stream_tags=language`. Add
`-select_streams v:0` to read one stream [S5].

| Question | Fields |
|---|---|
| Is the picture right? | width, height, pix_fmt, sample_aspect_ratio |
| Is the rate right? | r_frame_rate, avg_frame_rate, nb_frames |
| Are colours tagged? | color_space, color_transfer, color_primaries,
color_range |
| Will it play? | codec_name, profile, level, pix_fmt |
| Is the audio right? | codec_name, sample_rate, channels, channel_layout |
| Which language? | stream_tags=language, disposition |
| How big? | format=size, bit_rate, duration |

```sh
ffprobe -v error -select_streams v:0 -show_entries \
  stream=codec_name,profile,level,pix_fmt,width,height,r_frame_rate \
  -of default=nw=1 in.mp4
```

## Counting, not trusting

`nb_frames` in the header can be missing or wrong. Count by decoding
or by reading packets:

```sh
ffprobe -v error -select_streams v:0 -count_frames \
  -show_entries stream=nb_frames,nb_read_frames -of csv=p=0 in.mp4
ffprobe -v error -select_streams v:0 -count_packets \
  -show_entries stream=nb_read_packets -of csv=p=0 in.mp4
```

Both print 250 for the test source (10 s at 25 fps). `-count_frames`
decodes the stream, slow on a long file; `-count_packets` reads
without decoding [S5][S25]. Rule: frame count equals duration times
rate for a constant-rate file; if it does not, the file has dropped,
duplicated or variable-rate frames (timestamps-and-variable-frame-
rate.md).

## Per-frame and per-packet data

```sh
ffprobe -v error -select_streams v:0 -show_entries \
  frame=pict_type,pts_time -of csv=p=0 -read_intervals "%+#10" \
  in.mp4
```

`-read_intervals "%+#10"` reads the first 10 frames only [S5]; use
`-read_intervals 30%+5` to read 5 seconds from 30 s. Picture types
(I, P, B) show the GOP structure; `pts_time` jumps show gaps.
`-show_frames` on a whole file is huge; always bound it.

Keyframe list: `-skip_frame nokey` (seeking-and-keyframes.md).

## Format and bit rate

```sh
ffprobe -v error -show_entries format=format_name,duration,size,bit_rate \
  -of default=nw=1 in.mp4
```

`bit_rate` is the container's average including audio. For video
only, read the stream's `bit_rate`; MP4 files often lack it, so
compute it: `size x 8 / duration` minus audio. Trap: comparing a
platform's video-only bit rate figure with the container figure.

## Side data and rotation

A phone clip is often stored sideways with a rotation matrix. FFmpeg
applies it automatically on transcode; a stream copy keeps the matrix.

```sh
ffprobe -v error -select_streams v:0 -show_entries \
  stream_side_data=rotation -of csv=p=0 in.mp4
```

Prints nothing for the test file. Rule: probe `rotation` on every
phone clip, and the displayed size (`width x height` after rotation)
is what the platform sees [judgment]. Depart when: a copy of a
rotated clip must be fixed: re-encode, or use `-display_rotation`
(input option) to set the matrix.

## Probe size and long inputs

`-analyzeduration` and `-probesize` as input options make FFmpeg
read more of an odd file before deciding streams; raise them when a
stream is missing from the probe of a transport stream or a screen
recording [S3]. Defaults are fine for MP4 and MOV.

## Decision rules

- Rule: JSON for scripts, `default=nw=1` for people, bounded reads.
- Default: `-v error -show_format -show_streams -of json`.
- Depart when: a huge file: `-read_intervals`, `-select_streams`.
- Trap: believing the probe of the wrong stream: always select the
  stream type you mean.

## Advanced: ffprobe as a gate and a clock

Deepened 2026-12-14 on `ffmpeg 6.1.1-3ubuntu5`; fields checked
against the ffprobe manual [S13904].

- Exit codes: `ffprobe` returns 1 on a missing or unreadable file;
  `ffmpeg` returns 254 when missing and 183 on bad data (ran). A job script
  tests the code, not the printed text.
- A file cut short before its `moov` box fails with `moov atom not
  found` (the test `in.mp4` has no `+faststart`, so its index is
  at the end; `head -c 100000 in.mp4` reproduced it). A download
  that stopped early shows this; re-fetch, do not repair.
- Keyframes as data: `-show_entries packet=pts_time,flags` prints
  `K__` on keyframes. `-read_intervals "3%+#1"` printed
  `2.000000,I`: the read starts at the keyframe before 3 s.
- Human units: `-pretty` printed `6.22 Mibyte` and `5.22 Mbit/s`;
  `-sexagesimal` printed `0:00:10.000000`. Use them for reports,
  never for parsing.
- `-of json=c=1` gives compact JSON for logs; `-show_chapters`
  lists chapters (none in the bench file).
- `format_tags` shows the encoder string (`Lavf60.16.100` here),
  which tells you which tool made a file.

Trap: parsing the human text of ffprobe. Always ask for `-of json`
or `csv=p=0` with named `-show_entries` fields.

## Choosing

- Spec gate on a delivery: JSON plus the spec checker; not a
  player's info box, which hides tags and levels.
- Is a clip really constant rate: `-count_frames` against duration
  times rate; not `nb_frames`, which is header data.
- Where are the keyframes: packet `pts_time,flags`; not
  `-show_frames` on a whole file, which is huge.
- A 3 h recording, one question: `-read_intervals` with
  `-select_streams`; not a full probe.
- A phone clip's displayed size: rotation plus width and height;
  not width and height alone.
- Near alternative: `ffmpeg -i` prints the same facts to the log
  but cannot give JSON and exits with an error without an output.
