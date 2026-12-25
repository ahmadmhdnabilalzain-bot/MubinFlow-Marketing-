# Rate control and GOP

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: choosing CRF, capped CRF, two-pass or a bit-rate target,
and for keyframe spacing and B-frames.

When you need X, read from the line of Y:
- Which mode: "Choosing the mode".
- A platform ceiling on bit rate: "Capped CRF".
- A target file size: "Two-pass".
- Keyframe interval, closed GOP, scene cuts: "GOP and keyframes".

## Choosing the mode

- CRF: constant quality, the file size varies with the picture.
  Best default for any file where size is not fixed [S12][S13].
- Capped CRF: CRF with a ceiling (`-maxrate` and `-bufsize`); the
  quality target holds until the picture is hard to code and then the
  cap raises the CRF for that part [S12].
- Two-pass (average bit rate): a fixed size or average rate, with the
  first pass measuring the file and the second spending bits [S12].
- One-pass ABR, CBR: for live; not for files [S13].

Rule: CRF unless something states a number. If a platform states a
ceiling, capped CRF. If a file size is contractual (a TV spot upload
with a size cap, an upload limit), two-pass.

Default: CRF 20, preset medium (encoding-h264.md).

Trap: two-pass for a normal social file. It gains at most about 1%
over the veryslow preset at CRF for a much longer encode [S12].

## Capped CRF

```sh
ffmpeg -i in.mp4 -c:v libx264 -preset medium -crf 20 \
  -maxrate 8M -bufsize 16M -pix_fmt yuv420p -c:a copy capped.mp4
ffprobe -v error -show_entries format=bit_rate -of csv=p=0 capped.mp4
```

The probe prints 6282204 bits per second, under the 8 Mb/s cap
because the test picture is easy. The cap only bites on hard
content. `-bufsize` of 2 times `-maxrate` is a common start; a smaller
buffer is a tighter cap [S12][judgment]. libx264 does not control the
rate strictly, so leave 10 to 20% headroom under a platform ceiling
[S12][judgment].

Depart when: a spec says constant bit rate for a broadcast file:
`-b:v X -minrate X -maxrate X -bufsize 2X` with `-x264-params
nal-hrd=cbr`, as the wiki shows [S12].

## Two-pass

```sh
ffmpeg -i in.mp4 -c:v libx264 -preset medium -b:v 3M -pass 1 \
  -passlogfile tp -an -f null /dev/null
ffmpeg -i in.mp4 -c:v libx264 -preset medium -b:v 3M -pass 2 \
  -passlogfile tp -c:a aac -b:a 160k twopass.mp4
ls tp* | head -3
```

The first pass writes the log files named by `-passlogfile`; the
second reads them. Use a unique log name per job so parallel jobs do
not overwrite each other. On Windows write to `NUL` instead of
`/dev/null`. Target rate: file size in bits, divided by seconds,
minus the audio rate [S13].

```sh
ffprobe -v error -show_entries format=bit_rate -of csv=p=0 twopass.mp4
```

The probe prints 3137493: the 3 Mb/s video target plus the audio,
within 5% of the plan. Two-pass is accurate to a few percent, not exact; leave
3%
below any hard size cap [judgment].

## GOP and keyframes

- `-g N` is the maximum keyframe distance; `-keyint_min N` the
  minimum; `-sc_threshold 0` turns off extra scene-cut keyframes so
  the grid is regular [S12][S34].
- Platform rule of thumb: a keyframe every 2 s, closed GOP. One
  master serving every platform uses 2 s (platform-handoff.md).
- A regular grid makes a file cuttable by copy and each HLS or DASH
  segment start on a keyframe; scene-cut keyframes improve quality
  per bit.
- B-frames (`-bf 2` default with presets) improve compression and are
  fine for every playback target in this pack; set `-bf 0` only for
  low-latency or for old hardware [S12].

```sh
ffmpeg -i in.mp4 -c:v libx264 -crf 20 -g 50 -keyint_min 50 \
  -sc_threshold 0 -x264-params open-gop=0 -c:a copy grid.mp4
ffprobe -v error -select_streams v:0 -skip_frame nokey \
  -show_entries frame=pts_time -of csv=p=0 grid.mp4 | wc -l
```

The count is 5: keyframes at 0, 2, 4, 6 and 8 s.

Rule: `-g` equal to twice the frame rate for delivery; one frame rate
unit for an editing master that will be cut (seeking-and-
keyframes.md). Open GOP is off for platforms that ask for closed
(`open-gop=0` in x264; in x265 open GOP is on by default, so set
`-x265-params open-gop=0`) [S35].
Trap: `-g 250` (the x264 default) on a 25 fps file gives 10 s between
keyframes, which seeks slowly, cannot be cut cleanly and fails a
platform that asks for 2 s [S10].

## Decision rules

- Rule: CRF by default, a ceiling by stated need, two-pass by stated
  size.
- Default: CRF 20, `-g` 2 x fps, closed GOP.
- Depart when: a platform states a rate (capped CRF) or a size
  (two-pass).
- Trap: one mode's number in another mode: `-crf 20` and `-b:v 3M`
  together make a capped CRF only when `-maxrate` is also given; in
  libx264, `-b:v` with `-crf` ignores the bit rate in a CRF encode
  [S12][judgment].

## Advanced: what a cap costs (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5` (libx264). Source: 6 s of
`mandelbrot`, 1280x720. Uncapped CRF 23 made 3.17 MB at SSIM
0.9906. Adding `-maxrate 1500k -bufsize 3000k` made 1.26 MB at SSIM
0.9796 [S13905]. The cap saved 60% of the bytes and lost 0.011
SSIM: on busy footage it is visible; on a talking head it is not.

- Set `-bufsize` to 2 times `-maxrate` as a start; the FFmpeg
  H.264 guide pairs `-maxrate 1M` with `-bufsize 2M` and calls
  the buffer what the player is assumed to hold [S13905].
- The cap acts on the busiest scenes only: a calm scene stays
  where CRF puts it.
- Two-pass is for a size or an average rate to the byte; for
  quality at the lowest size on a free-form file CRF is better.

Trap: a platform's stated "bit rate" is usually an average for
their ladder; setting your file's cap to it and then seeing the
platform re-encode wastes quality. Read their spec for max and
for GOP, and cap only to the stated maximum.

## Choosing

- Free-form delivery: CRF; not two-pass, which wastes time.
- A platform with a stated maximum: CRF with `-maxrate` and
  `-bufsize`; not a bare `-b:v`, which starves busy scenes.
- A file that must be an exact size: two-pass `-b:v`; not CRF,
  whose size you cannot predict.
- Live or low-latency: a short GOP, no lookahead; not slow presets.
