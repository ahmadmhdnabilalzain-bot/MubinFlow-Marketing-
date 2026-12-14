# Joining clips

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: putting clips one after another, with the concat demuxer
(no re-encode), the concat filter (re-encode) or the concat protocol,
and for repairing a join that goes out of sync or stalls.

When you need X, read from the line of Y:
- Which of the three: "Choosing the method".
- Joining without re-encoding: "The concat demuxer".
- Different sizes or rates: "The concat filter".
- A join with a gap, a freeze or lost audio: "Join faults".

## Choosing the method

There are three. The demuxer reads a list of files and joins their
packets: it needs the same codecs and settings in every file, and no
re-encode happens. The filter joins decoded frames: it accepts mixed
sources but re-encodes the whole result and needs the same frame size
and rate on every input. The protocol joins at file level and works
only on formats such as MPEG-TS [S11][S3].

Rule: same codec, size, frame rate, pixel format, sample rate and
channel layout in every file, and joining without a re-encode is
wanted: demuxer. Anything else: filter.

Default: concat filter, because source mismatch is the normal case
for generated and phone clips, and a re-encode is happening anyway.

Depart when: the inputs came from one encode (segments of one film)
and a lossless join matters: demuxer.

Trap: the demuxer accepts files that differ and produces a result
that plays wrongly (a frozen picture at the join, a wrong aspect, a
green frame). It does not check. Probe every file first and compare.

## The concat demuxer

```sh
cat > list.txt <<'L'
file 'a.mp4'
file 'b.mp4'
L
ffmpeg -f concat -safe 0 -i list.txt -c copy joined-copy.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 \
  joined-copy.mp4
```

The duration is the sum, 10.02 s here. `-safe 0` allows paths that are
absolute or leave the list's folder; leave safe mode on when the list
comes from anywhere you do not control [S3]. Quote single quotes in a
file name as `'\''`. A file name starting with a dash is read as a
path in a list, which is not an option.

Optional directives per file: `duration` (when the container's value
is wrong), `inpoint` and `outpoint` (cut a segment without a separate
command, still keyframe-bound with copy) [S3].

```sh
cat > list2.txt <<'L'
file 'in.mp4'
inpoint 2
outpoint 4
file 'in.mp4'
inpoint 6
outpoint 8
L
ffmpeg -f concat -safe 0 -i list2.txt -c:v libx264 -crf 20 -c:a aac \
  segments.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 segments.mp4
```

The duration is 4.24 s here, not 4: each segment's audio runs a
little past its video. Add `-t 4` or trim the audio branch when the
length is contractual. With `-c copy`, in and out points snap to
keyframes; with a re-encode the picture cuts are exact.

Trap: timestamps. The demuxer adds each file's duration to the next
file's timestamps; a wrong container duration (a file cut by copy
with an edit list) shifts everything after it, so audio drifts. Fix
with an explicit `duration` line or re-encode [S3].

## The concat filter

```sh
ffmpeg -i a.mp4 -i b.mp4 -filter_complex \
  "[0:v]fps=25,scale=1920:1080,setsar=1,format=yuv420p[v0];\
[1:v]fps=25,scale=1920:1080,setsar=1,format=yuv420p[v1];\
[0:a]aresample=48000,aformat=channel_layouts=stereo[a0];\
[1:a]aresample=48000,aformat=channel_layouts=stereo[a1];\
[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 20 -pix_fmt yuv420p \
  -c:a aac -b:a 192k joined.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 joined.mp4
```

The duration is 10.03 s here. Every video input must agree on size and
frame rate, and every input must have the same number of streams, so
normalise each branch first as above [S11][S2]. `setsar=1` stops a
sample aspect ratio mismatch from stretching a clip.

Rule: normalise each branch to the final spec (fps, size, SAR, pixel
format, sample rate, layout) before the concat. A silent clip needs an
audio branch: `anullsrc` trimmed to the clip length.

```sh
ffmpeg -f lavfi -i testsrc2=size=1920x1080:rate=25:duration=2 \
  -i b.mp4 -f lavfi -i anullsrc=r=48000:cl=stereo -filter_complex \
  "[2:a]atrim=0:2[sil];[0:v][sil][1:v][1:a]concat=n=2:v=1:a=1[v][a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 22 -c:a aac silent-first.mp4
```

## Join faults

- Join stalls or output is short: a branch has timestamps that do not
  start at zero. Add `setpts=PTS-STARTPTS` and `asetpts=PTS-STARTPTS`
  on each branch (filtergraphs.md).
- Audio longer than video at the join: the audio of each clip is a
  few ms longer than its video. Trim audio with `atrim=duration=`
  equal to the video length, or use `-af aresample=async=1` [S9].
- A click at each join: add a 10 ms audio fade at each end, or a
  short `acrossfade` (transitions-xfade-acrossfade.md).
- Wrong aspect after the join: mixed sample aspect ratios; `setsar=1`.
- Colour shift in one clip: mixed colour tags; convert them to one
  space before the join (colour-conversion-and-tonemap.md).

Check every join by probing the count and the duration:

```sh
ffprobe -v error -select_streams v:0 -count_frames \
  -show_entries stream=nb_read_frames -of csv=p=0 joined.mp4
```

Expect 250 frames: 125 + 125. If it is off by one or more, the frame
rate conversion in a branch dropped or duplicated a frame.

## Decision rules

- Rule: normalise, then concat; probe the result.
- Default: filter with re-encode; CRF 18 when more work follows.
- Depart when: lossless join of same-encode segments: demuxer.
- Trap: concatenating files with `cat` or the `concat:` protocol on
  MP4: it produces a broken file. The protocol joins the bytes of
  the files (the docs call it a physical concatenation), so only
  transport streams survive it [S11][S39].

## Advanced: what a bad join does silently (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`; the concat demuxer's options
are in the formats manual [S13903].

Test: `a.mp4` (1920x1080) and a 1280x720 copy of it joined with the
concat demuxer and `-c copy`. The command succeeded and the probe
reported 1920x1080 with 250 frames, but a frame-level probe found
124 frames at 1920x1080 and 124 at 1280x720 in the one stream.
Players handle that differently: some resize, some freeze, some
show green. The success exit code proves nothing.

- Check a join before copying: probe each part for codec, size,
  fps, pixel format, time base and audio rate; any difference means
  a re-encode (the filter `concat`, joining-concat.md above).
- Per-frame check after a join: `-show_entries frame=width,height`
  piped to `sort | uniq -c` must show one size.
- With `-safe 0` the list file may point to any path; quote
  untrusted names or build the list in code.
- `-c copy` joins keep each part's keyframes, so a join is as
  seekable as its parts.

Trap: an A/B pair of one platform's exports with a different
colour tag. The copy join works and the second half shifts colour;
probe the tags too.

## Choosing

- Identical parts from the same encode (segments, a split master):
  concat demuxer with copy; not the filter, which re-encodes.
- Parts from different sources or sizes: `concat` filter after
  normalising each input; not the demuxer.
- Joining with a dissolve: `xfade` (transitions-xfade-acrossfade.md);
  not concat, which is a hard cut.
- Near alternative: join image sequences by numbering them into one
  folder, then encode once; no generation loss.
