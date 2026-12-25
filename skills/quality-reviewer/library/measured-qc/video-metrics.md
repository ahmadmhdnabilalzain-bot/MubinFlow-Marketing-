# Video metrics: VMAF, SSIM and PSNR for a re-encode or a rescale

Read when the question is "did the encode, the platform re-encode or the
rescale hurt the picture", with a reference file in hand. These metrics
compare two files; they cannot judge a film with no reference, and they
cannot judge taste. Verified: 2026-12-13. Companion:
[measured QC](measured-qc.md), [tools register](qc-tools-register.md);
the generation-specialist playbook "match a re-encoded delivery" is the
maker's side of the same question.

Tags: [S#] source; [judgment] pack rule; [run here] executed on this host
(FFmpeg 6.1.1).

## What was run, and what was not

You have no command line: these commands are run by the host. Ask for
their output; with none, the row is `held for machine check`.

- SSIM and PSNR: run here, on a 10 s 1280x720 clip encoded at three
  quality settings. Numbers below are real.
- VMAF: not run. The FFmpeg on this host lists no `libvmaf` filter
  (`ffmpeg -filters | grep vmaf` shows only `vmafmotion`). The brief for
  this unit forbids downloading other binaries, so the VMAF command is
  given from the documentation [S6800] [S6802] [S6803] and marked
  untested here. A reviewer's host must list `libvmaf` before the row
  "VMAF at or above target" can be answered; otherwise the row is
  `held for machine check`.

## 1. The three metrics and what each is for

- PSNR: 10 x log10(MAX squared over mean squared error) between two
  frames [S6800]. Cheap, exact, blind to structure. Use it to confirm a
  lossless step (a copy must be infinite or very high) and to compare two
  encodes of the same clip at the same size.
- SSIM: structural similarity per frame, per plane, 0 to 1 [S6800].
  Closer to what an eye sees in flat and edge regions. Use it for
  encoder-setting comparisons and to find the frame where a re-encode
  falls apart (`stats_file`).
- VMAF: Netflix's fused model of several features, 0 to 100, trained on
  viewers' scores [S6802]. The one that tracks a viewer best on
  compressed content. Use it for the decision, SSIM and PSNR for the
  diagnosis.

Measured here [run here]: a 1280x720 test clip, three x264 CRF settings,
against the source.

- CRF 18: file 4.99 MB, SSIM All 0.9985, PSNR average 49.9 dB.
- CRF 28: file 1.67 MB, SSIM All 0.9881, PSNR average 40.1 dB.
- CRF 38: file 0.64 MB, SSIM All 0.9714, PSNR average 35.4 dB.

Reading: PSNR drops about 10 dB between CRF 18 and 28 and 5 dB between 28
and 38 while the file shrinks 3 times and then 2.6 times. The curve is not
linear; a bit rate cut does not cost a fixed amount of quality
[judgment]. A single number at one setting says nothing of the next.

A broken clip for contrast: the same clip with 2 s of black dropped in
scored SSIM All 0.878 and PSNR average 14.2 with a minimum of 7.2 dB
[run here]. The minimum, not the average, finds a local fault: take the
`min` of PSNR and the lowest frame in the SSIM log, not only the mean.

## 2. The rules for a fair comparison

Rule: both files must match in size, pixel format, frame count and
alignment, and the reference is the first or last file by a fixed order.
FFmpeg treats input 1 of `psnr` and `ssim` as the main file and input 2 as
the reference [S6800]; for `libvmaf` the first input is the distorted file
and the second the reference [S6800]. Swapping them is the commonest
error: write the order in the record.

Trap [run here]: different sizes stop the run. `ssim` printed "Width and
height of input videos must be same" and failed. Scale the distorted file
up to the reference size first, with a named scaler:

    ffmpeg -i dist.mp4 -i ref.mp4 -lavfi \
      "[0:v]scale=1280:720:flags=bicubic[a];[a][1:v]ssim" -f null -

That run gave SSIM All 0.961 for a 640x360 copy of a 720p clip [run
here]. The score is the loss from the rescale, as intended.

Trap: timestamps. If the distorted file starts a frame late, every frame
is compared with its neighbour and scores collapse. Reset both with
`setpts=PTS-STARTPTS` before the metric [run here] and confirm the frame
counts match with ffprobe `nb_frames`.

Trap: reusing a label. One filter graph cannot feed `[a][b]` to two
filters; `split` each input first [run here]:

    [0:v]setpts=PTS-STARTPTS,split[a1][a2];
    [1:v]setpts=PTS-STARTPTS,split[b1][b2];
    [a1][b1]ssim;[a2][b2]psnr

## 3. VMAF settings (documented, not run here)

Command shape [S6800] [S6803]:

    ffmpeg -i dist.mp4 -i ref.mp4 -lavfi \
      "libvmaf=log_fmt=json:log_path=vmaf.json:n_threads=4" -f null -

Options [S6800]: `model` (default `version=vmaf_v0.6.1`), `feature` for
extra features, `log_path`, `log_fmt` (xml, json, csv, sub), `pool`
(mean, harmonic_mean or min), `n_threads`, `n_subsample`.

- Resolution: the default model assumes a 1080p display viewed from three
  screen heights [S6802]. Do not compare an absolute score taken at 480p
  with one at 1080p. For a low-resolution file with a high-resolution
  source, upscale the file to 1080p and score against the source [S6802].
- 4K: the default model is trained up to 1080p; for 4K use the 4K model
  (viewing at 1.5 screen heights) for an absolute reading, or the default
  for a relative comparison only [S6802].
- Pooling: the mean hides a short bad run. Start with `mean` for the
  headline and `min` or `harmonic_mean` to catch the worst stretch
  [S6800] [judgment].
- Cost: `n_subsample=5` scores every fifth frame; for a first look, not
  for a verdict [S6800].
- The model assumes a living-room screen, not a phone held close. A phone
  film is judged with a margin [judgment].

Starting point for a target [judgment]: a delivery re-encode should score
about 93 or higher on the mean at its own resolution, and no 2 second run
below 85. Treat 6 VMAF points as a difference an ordinary viewer begins
to notice; this is the common reading of "just noticeable difference" in
Netflix's own writing, recalled here and [unverified] until the model
paper is re-read. Depart from it when the source is already poor (an
over-compressed phone file: the score caps at what the source holds) or
when a platform's own re-encode will follow (score the platform's output,
not ours).

## 4. Choosing the metric

- A client asks "is the Instagram version as good as the master": VMAF if
  `libvmaf` is on the host, scored on the platform's downloaded file at
  its resolution; else SSIM plus an eye pass on a frame grab. Not PSNR
  alone: it over-punishes a harmless sharpening.
- Two encoder settings for one master: SSIM or VMAF with the file sizes
  beside them; the cheaper setting that holds within 1 VMAF point wins.
- A graded versus an ungraded clip: none of the three. The grade is meant
  to change the pixels; a metric will report damage that was the brief.
  Use the colour-grading checks.
- A generated clip against a reference photo: none. There is no pixel
  alignment; use the fault catalogue and a reader panel.
- A cinema or HDR master: none of these default models. Use the
  broadcaster's or cinema's own QC and the grading route.

Trap: scoring a file against itself returns the maximum and proves only
that the command ran. Run one control pair (a copy, expect the top score)
and one known-bad pair (a CRF 45 encode) each time a host or build is new;
write both in the record [judgment].
