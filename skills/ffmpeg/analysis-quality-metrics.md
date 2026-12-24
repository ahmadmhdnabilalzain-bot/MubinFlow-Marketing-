# Quality metrics: PSNR, SSIM and VMAF

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read for: proving that an encode is close to its source, comparing two
encodes, and choosing a CRF by evidence.

Metrics compare a reference with a distorted copy. They are objective
checks that catch a gross loss; they do not replace a viewer, because
a score cannot see banding, a colour shift or a lip-sync fault the way a
viewer does [judgment].

## Preconditions

Both inputs must have the same size, pixel format and frame count; the
filters compare frame by frame [S2]. Scale or convert the encode back
to the reference size first, and align start times
(timestamps-and-variable-frame-rate.md). A comparison of different
resolutions without scaling is meaningless.

## PSNR and SSIM

```sh
ffmpeg -i in.mp4 -c:v libx264 -crf 18 -an c18.mp4
ffmpeg -i in.mp4 -c:v libx264 -crf 32 -an c32.mp4
for c in 18 32; do
  ffmpeg -loglevel info -i c$c.mp4 -i in.mp4 -lavfi \
    "[0:v][1:v]psnr=stats_file=psnr$c.log;[0:v][1:v]ssim=ssim$c.log" \
    -f null - 2>&1 | grep -E "PSNR|SSIM" | sed "s/^/crf $c: /"
done
```

The first input is the encode and the second the reference. Each run
prints a `PSNR y:... average:... min:... max:...` line and an `SSIM
Y:... All:...` line [S2]. On the test source CRF 18 scores a PSNR
average of 50.7 dB and an SSIM of 0.9986, CRF 32 scores 39.0 dB and
0.9849; rule-of-thumb readings:
above 40 dB is hard to tell from the source, 30 to 35 shows visible
loss, and an SSIM above 0.98 is close [judgment]. Those readings hold
for a single codec on the same content; scores do not compare across
different content or against a platform's numbers.

Use `min` and the per-frame log (`stats_file`), not only the average:
one bad scene hides in a mean. Trap: PSNR of a colour-converted or
tone-mapped output against the original: any change on purpose reads
as a loss.

## VMAF [not in this build]

VMAF (Netflix's video multimethod assessment) correlates better with
viewers than PSNR. FFmpeg has the filter `libvmaf`, which needs
FFmpeg built with libvmaf; the first input is the distorted video, the
second the reference [S2]. The filter lists `model`, `log_path`,
`log_fmt` and `n_threads` options [S2]. This build lacks it: a
command with `libvmaf` stops with `No such filter: 'libvmaf'`.

```text
ffmpeg -i encode.mp4 -i reference.mp4 -lavfi \
  "[0:v][1:v]libvmaf=log_path=vmaf.json:log_fmt=json:n_threads=4" \
  -f null -
```

(Not run: the filter is absent here.) Rule: on a machine that has
libvmaf, use it for CRF choice and for bulk checks, and report the
mean and the 1st-percentile score, because a mean hides short bad
passages. Where it is absent, SSIM and PSNR with a viewer's look at
the worst frames is the fallback.

```sh
ffmpeg -hide_banner -filters 2>/dev/null | grep -c libvmaf || true
```

The count is 0 in this build: check this before a job that needs it.

## Choosing a CRF by evidence

1. Take a 10 s sample of the real film with the hardest scene.
2. Encode at CRF 18, 20, 22, 24.
3. Score each against the sample (SSIM, plus VMAF where available).
4. Pick the highest CRF whose worst-frame score still passes the
   client's bar, then confirm with a viewer on a phone.

Done when the chosen CRF is written in the job file with the score
and the sample time range.

Trap: choosing a CRF from a synthetic or easy sample: noise, grain,
gradients and fast motion are what fail first.

## Motion and complexity

`vmafmotion` (native, no library needed) reports a motion score per
frame, a rough measure of how hard a clip is to encode:

```sh
ffmpeg -loglevel info -i in.mp4 -vf vmafmotion -an -f null - 2>&1 \
  | grep -i "VMAF Motion" | sed -n 1,1p
```

Use it to sort clips: a high motion score needs a lower CRF or a
higher cap [judgment].

## Decision rules

- Rule: same size, same frame count, encode first, reference second
  (PSNR, SSIM); distorted first, reference second (VMAF).
- Default: SSIM and PSNR with the worst frame; VMAF where built in.
- Depart when: the question is look, not loss (grade, colour,
  captions): a viewer decides.
- Trap: trusting the mean.

## Advanced: find the worst frame, not the mean (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`. `ssim=stats_file=ss.txt` writes
one line per frame (`n:1 Y:0.9958 U:0.9954 V:0.9955 All:0.9957`);
sorting the file found the worst frames of a medium-preset CRF 23
encode of the `mandelbrot` source at `All:0.9859` (frames 149 and
150) against a mean of about 0.9906 [S13901]. The mean hid a 0.005
dip at a scene's end.

- Per-plane figures show where loss sits: a low `U` or `V` with a
  good `Y` means chroma loss (pixel-formats-profiles-faststart.md).
- This build has `psnr`, `ssim` and `msad` but not `libvmaf`
  (`vmafmotion` is only a motion score); VMAF needs a build with
  libvmaf [S13901].
- Compare like with like: same size, same frame count and rate, and
  the reference second (`-i encoded -i source`).
- Rules of thumb for SSIM and PSNR are for one codec and one kind
  of footage; do not compare a number from x264 with one from AV1.

Trap: using a 0.99 SSIM as a pass mark. Pick a pass mark per kind
of footage from three real clips, then keep it.

## Choosing

- A CRF choice for a new house look: encode three real clips at
  three CRFs; compare worst-frame SSIM and look; not one number.
- Is a conversion lossless: `psnr` equal to `inf` or `framemd5`;
  not SSIM.
- Perceptual quality for a codec comparison: VMAF where the build
  has it; not PSNR, which tracks it poorly.
