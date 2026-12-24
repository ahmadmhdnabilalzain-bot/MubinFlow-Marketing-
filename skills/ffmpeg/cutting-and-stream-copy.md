# Cutting and stream copy

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read for: trimming a film or a clip, choosing between a copy and a
re-encode, and saying honestly how exact the cut is.

When you need X, read from the line of Y:
- Copy or re-encode: "The decision".
- A copy cut that starts early or freezes: "Copy cut problems".
- A copy that starts 80 ms late, or audio and picture out of step:
  "Edit lists, start offset and -bf 0".
- Frame-exact cut: "Frame-accurate cut".
- Cutting many segments: "Several cuts from one file".

## The decision

Stream copy (`-c copy`) moves packets without decoding them: nothing
is lost, it takes seconds and CPU is idle. A copy cut can only begin
at a keyframe and its end falls on a packet boundary [S10][S40].

Rule: copy when (a) the cut points are on keyframes, or a slightly
early start is acceptable, (b) the next step is a re-encode anyway or
the file goes straight to an archive, and (c) no filter, scale, fade
or caption touches the picture. Re-encode when the cut must be
frame-exact, when anything is burnt in, when two sources must be
joined with different settings, or when the file goes to a platform
with strict specs.

Default: re-encode with CRF 18 for a working cut that will be
re-encoded again; the loss is below what a viewer sees at one
generation [judgment].

Depart when: the master is already delivery quality and a client only
wants it shortened by a few seconds at a scene change: copy at the
keyframe before it.

Trap: a copy cut that "plays fine" in a desktop player but leaves a
few grey or frozen frames at the start on a phone or in an editor.
Probe the first frames of every copy cut.

## Copy cut problems

```sh
ffmpeg -ss 3.2 -i in.mp4 -t 2 -c copy copycut.mp4
ffprobe -v error -select_streams v:0 -show_entries \
  packet=pts_time,flags -of csv=p=0 copycut.mp4 | sed -n 1,3p
ffprobe -v error -show_entries format=start_time,duration \
  -of csv=p=0 copycut.mp4
```

Asked to start at 3.2 s, the copy begins at the keyframe at 2 s: the
first packet prints `-1.200000,KD_`, a keyframe 1.2 s before the
requested start, and the next two packets carry negative times too.
The container hides that lead-in with an edit list, so some players
show it and some do not [S10]. That is why a copy cut can look right
in one player and wrong in another.

Fixes, in order:
1. Re-encode (next section).
2. Move the start to a keyframe time from the keyframe list
   (seeking-and-keyframes.md).
3. Use `-avoid_negative_ts make_zero` to stop negative start times in
   the output, and accept up to one GOP of extra picture [S1].

## Edit lists, start offset and -bf 0

An MP4 or MOV with B-frames stores pictures out of order, so the
first decoded timestamp sits before the first shown one. The container
hides that gap with an edit list, and the demuxer applies it by
default (`ignore_editlist` default false) [S30401]. Bench
(`ffmpeg 6.1.1`, libx264 25 fps, AAC; `ffprobe start_time` of the
video stream):

| Case | Video start | Audio start |
|---|---|---|
| `-bf 2` file, read normally | 0.00 s | 0.00 s |
| same file, `-ignore_editlist 1` | 0.08 s | 0.00 s |
| `-bf 0` file, read either way | 0.00 s | 0.00 s |
| `-c copy` of the `-bf 2` file, normal read | 0.00 s | 0.00 s |
| `-ignore_editlist 1 -i ... -c copy` output, normal read | 0.08 s | 0.00 s |

Two B-frames at 25 fps is 0.08 s: the gap the edit list was hiding.
Rules:
- Stream copy with the edit list honoured (the default) keeps the
  start correct and writes a fresh edit list.
- `-ignore_editlist 1` on input followed by `-c copy` bakes the gap
  in: the picture then starts 80 ms after the audio for good. Use the
  flag only to inspect or repair a damaged list, never on a copy
  that is delivered.
- With `-bf 0` there is no reordering, so no gap and no edit list for
  the picture: the start is 0 with the flag on or off. Pair `-bf 0`
  with a job that must ignore edit lists (a tool that cannot read
  them), at a cost of file size at the same quality
  (rate-control-and-gop.md).
- Check after any copy: `ffprobe -show_entries stream=start_time`
  for each stream, and again with `-ignore_editlist 1`. A difference
  names an edit list; two streams more than one frame apart is a
  fault.

## Frame-accurate cut

```sh
ffmpeg -ss 3.2 -i in.mp4 -t 2 -c:v libx264 -crf 18 -preset medium \
  -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart exact.mp4
ffprobe -v error -select_streams v:0 -count_frames \
  -show_entries stream=nb_read_frames -of csv=p=0 exact.mp4
```

The count is 50. Rules that make it exact:
- `-ss` before `-i` (accurate by default when transcoding) [S1].
- Give the length with `-t` (a duration), not `-to` after a moved
  start, so that the arithmetic cannot drift.
- Use frame-aligned times: at 25 fps a multiple of 0.04. A time
  between frames rounds to a frame, and the same time at 29.97 fps
  rounds differently.
- Check the output frame count against `duration x rate`.

For NTSC rates keep the rational rate: `30000/1001`, not `29.97`,
when a job file states a rate [S8].

## Cutting from the end

```sh
ffmpeg -sseof -3 -i in.mp4 -c:v libx264 -crf 18 -c:a aac last3.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 last3.mp4
```

The duration is 3.005 s in this run. Use it for
end cards and for taking the last N seconds without computing the
length [S1].

## Several cuts from one file

Trim filters keep one decode and make several outputs. For two
segments joined in one go:

```sh
ffmpeg -i in.mp4 -filter_complex \
  "[0:v]trim=0:2,setpts=PTS-STARTPTS[v0];\
[0:a]atrim=0:2,asetpts=PTS-STARTPTS[a0];\
[0:v]trim=6:8,setpts=PTS-STARTPTS[v1];\
[0:a]atrim=6:8,asetpts=PTS-STARTPTS[a1];\
[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 20 -c:a aac two-parts.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 two-parts.mp4
```

The duration prints 4.000000. For a long source with many cuts
this decodes the whole file each time a label is read from `[0:v]`;
prefer one command per cut with input seeking, then join (joining-
concat.md).

Decision: under five cuts of a short file, a filtergraph; over five or
a long source, separate seeks and a join [judgment].

## Silence-safe cuts

Cutting inside speech clicks when the cut is not on a zero crossing
or when an AAC priming sample is dropped. Add a 10 ms fade on each
cut audio edge:

```sh
ffmpeg -ss 3.2 -i in.mp4 -t 2 -c:v libx264 -crf 18 \
  -af "afade=t=in:d=0.01,afade=t=out:st=1.99:d=0.01" \
  -c:a aac fade-edges.mp4
```

Trap: fading the video and not the audio edge on a cut that lands
inside a word.

## Decision rules

- Rule: ask what the cut is for, then pick copy (archive, trim at a
  scene change) or re-encode (everything else).
- Default: re-encode, CRF 18, `-ss` before `-i`, `-t` for length.
- Depart when: a stream copy is requested for speed on a long file
  and the cut points are keyframes: copy, then probe the first
  packets and the duration.
- Trap: promising a frame-accurate cut and delivering a copy.

## Advanced: what a copy cut really gives (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`, source `in.mp4` (keyframe every
2 s, 25 fps), cut 2 s from 3 s [S13900]. Frames counted with
`-count_frames`:

| Command | Frames | First pts | Length |
|---|---|---|---|
| `-ss 3 -i in -t 2 -c copy` | 52 | 0 | 2.08 s |
| `-i in -ss 3 -t 2 -c copy` | 27 | 1.0 | 2.07 s |
| `-ss 3 -i in -t 2` re-encoded | 50 | 0 | 2.00 s |

- Input `-ss` with copy started at the keyframe before 3 s and kept
  all 52 frames; the output `-ss` form wrote 27 frames and a first
  pts of 1.0, so the first second is a freeze or black in some
  players. Neither is frame accurate.
- Only a re-encode gave exactly 50 frames.
- For a client cut, a copy cut is a draft; the delivery is a
  re-encode (or a cut on a keyframe you made, with `-g` set at
  encode time, see seeking-and-keyframes.md).

Trap: shipping a copy cut after checking only the duration. Count
frames and look at the first and last second.

## Choosing

- Trim of a camera original for an editor, speed over exactness:
  copy with input `-ss`; not output `-ss`, which writes the odd
  first pts.
- A cut that must start on a named frame: re-encode (or encode with
  keyframes at the cut points); not a copy.
- Many cuts from one long file: one decode and the `segment` or
  `select` route, or a loop of input-seeked copies for drafts; not
  re-encoding the whole file per cut.
