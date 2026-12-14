# Seeking and keyframes

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: a cut that starts in the wrong place, a slow `-ss`, a
thumbnail grab, or any time you must say how exact a start point is.

## The two places for -ss

- Before `-i` (input seeking): jumps by keyframe, very fast. When
  transcoding it is also frame-accurate, because FFmpeg decodes from
  the keyframe and discards frames up to the point; with stream copy
  or `-noaccurate_seek` the extra frames before the point are kept
  [S10][S1].
- After `-i` (output seeking): decodes and discards everything from
  the start, slow for a late point, and filter timestamps are not
  reset, which matters for burnt subtitles [S10].

Rule: for a re-encode, put `-ss` before `-i`; it is fast and exact.
For a stream copy, `-ss` lands on a keyframe, never between (cutting-
and-stream-copy.md). Put `-ss` after `-i` only when a filter needs the
original timestamps (subtitles keyed to the source clock) [S10].

Default: `ffmpeg -ss 3.2 -i in.mp4 -t 2 ...` with the time in seconds.

```sh
ffmpeg -ss 3.2 -i in.mp4 -t 2 -c:v libx264 -crf 20 -c:a aac in-seek.mp4
ffmpeg -i in.mp4 -ss 3.2 -t 2 -c:v libx264 -crf 20 -c:a aac out-seek.mp4
for f in in-seek out-seek; do
  ffprobe -v error -select_streams v:0 -count_frames \
    -show_entries stream=nb_read_frames -of csv=p=0 $f.mp4
done
```

Both files hold 50 frames (2 s at 25 fps) and the same picture: on a
re-encode the two placements agree and only the speed differs.

## When the time is wrong anyway

- A copy cut starts earlier than asked: it snapped back to the previous
  keyframe [S10]. Fix: re-encode, or cut at a keyframe time.
- The first frames of a copy cut freeze or show grey blocks: the
  decoder lacks the reference frame. Same cause, same fix.
- A grab at the end of a file returns nothing: the time is past the
  last frame. Use `-sseof -1` to count from the end [S1].
- `-ss` with `-t` and `-to` together: `-t` wins [S1].

```sh
ffmpeg -sseof -1 -i in.mp4 -frames:v 1 last.png
ffprobe -v error -show_entries format=duration -of csv=p=0 in.mp4
```

## Listing keyframes

Find the keyframes before you promise a copy cut:

```sh
ffprobe -v error -select_streams v:0 -skip_frame nokey \
  -show_entries frame=pts_time -of csv=p=0 in.mp4
```

This prints one time per keyframe: 0, 2, 4, 6 and 8 s on the test
source, whose keyframe interval is 50 frames. Real films vary: a libx264 file
made without a `-g` has a
keyframe at most every 250 frames, 10 s at 25 fps [S10]. A phone clip
may have one every second; a screen recording may have one per scene.

Rule: before a copy cut, list the keyframes around the cut point and
move the cut to one, or accept a re-encode.

## Making a file easy to cut

If a master will be cut again and again, give it regular keyframes:
`-g 25 -keyint_min 25` (one per second at 25 fps) and `-sc_threshold
0` to stop extra scene-cut keyframes at unpredictable places
(rate-control-and-gop.md). The cost is bit rate: more keyframes, a
larger file at the same CRF [judgment].

```sh
ffmpeg -i in.mp4 -c:v libx264 -crf 20 -g 25 -keyint_min 25 \
  -sc_threshold 0 -c:a copy regular.mp4
ffprobe -v error -select_streams v:0 -skip_frame nokey \
  -show_entries frame=pts_time -of csv=p=0 regular.mp4 | wc -l
```

The count is 10: one keyframe per second for 10 s.

## Seeking on the audio side

Audio has no keyframes in AAC or Opus: every packet is a seek point,
so audio cuts are accurate to a packet (about 21 ms for AAC at 48 kHz)
[judgment]. The mismatch between exact audio and keyframe-snapped
video is what makes a copy cut go out of sync by a fraction of a
second.

## Decision rules

- Rule: transcoding, `-ss` first; copying, a keyframe time only.
- Default: seconds with decimals; `-ss` before `-i`.
- Depart when: burning subtitles or timed text from the source file's
  clock while seeking: `-ss` after `-i`, or shift the subtitle file by
  the same offset (subtitles-soft-and-burned.md).
- Trap: reading "accurate" as "exact to a copy": the accuracy rule is
  for re-encodes only. A client told "frame-accurate" must get a
  re-encode or a file cut on a keyframe.

## Advanced: measured keyframe behaviour (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`.

- On `in.mp4` (keyframes at 0, 2, 4 s) a probe for the frame after
  3 s with `-read_intervals "3%+#1"` printed `2.000000,I`: the
  nearest earlier keyframe, because the reader must start there.
- A re-encode with `-ss 3` before `-i` made exactly 50 frames for
  `-t 2`; the same with stream copy made 52, starting at the
  previous keyframe (cutting-and-stream-copy.md).
- Put keyframes where cuts will fall: encode review copies with a
  keyframe every second (`-g 25` at 25 fps) so a later copy cut is
  at worst 1 s early; the cost is 5 to 10% in size [judgment].
- Add `-force_key_frames "expr:gte(t,n_forced*1)"` when the
  frame rate varies and `-g` would not hold a time interval
  [S13902].

Trap: seeking with `-ss` after `-i` on a long file: FFmpeg decodes
from the start to the point, so a 2 h file takes minutes.

## Choosing

- A thumbnail or a probe at a time: input `-ss`; not output `-ss`.
- A frame-accurate re-encoded cut: input `-ss` plus re-encode, which
  FFmpeg corrects to the frame; not a copy.
- Cuts to be copied later: encode with a short keyframe interval;
  not the default 250-frame GOP.
