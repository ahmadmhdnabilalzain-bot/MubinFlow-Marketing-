# Cutting and stream copy

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: trimming a film or a clip, choosing between a copy and a
re-encode, and saying honestly how exact the cut is.

When you need X, read from the line of Y:
- Copy or re-encode: "The decision".
- A copy cut that starts early or freezes: "Copy cut problems".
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
