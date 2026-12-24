# Playbook: check a render against a reference frame set

Verified: 2026-12-14

Brief to hand-in. Use it when a re-render, a new encode or a new tool
version must give the same picture as an approved one.

## Brief

Write first: the approved frames (a numbered set, signed off earlier);
the thresholds; the colour config; what a difference may mean.

## Steps

1. Extract the same frames from the new render with FFmpeg (frame
   numbers, not times).
2. Convert both sets to one data format with `oiiotool -d`.
3. Run `oiiotool a.png b.png --fail 0.1 --failpercent 1 --diff`; keep
   the exit status and a difference image
   ([image measures](image-measures-oiio.md)).
4. Run `--pdiff` on the failures only.
5. A blind model viewer reads each difference image and the frame
   beside it.
Hand-in: a table (frame, result, mean error, PSNR), the difference
images, the viewer's verdict on each failure.

## Quality gate

- Frame numbers match one-to-one; no frame is missing.
- The threshold and percentage are in the script, not in a memory.
- Every `FAILURE` was read by the viewer and named: expected,
  defect, or a threshold too tight.
- The colour config named in the note is the one used.

## Choosing

- oiiotool diff: fits stills of a deterministic render; does not fit a
  noisy sampler (use statistics).
- Viewer only: fits three frames; why not for 100 frames at full size.
- FFmpeg `ssim` clip against clip: fits a codec comparison; why not for
  colour-managed sign-off: it does not read EXR spaces.

## Worked example (invented)

Majlis Oud House, a Sharjah perfumer, re-encodes a 20 s product film
after changing encoder settings. Ten frames were compared: eight passed
`--fail 0.1 --failpercent 1`, two failed on a gold highlight; the
difference images showed banding in the highlight; the viewer marked
a defect, the encoder's bit rate was raised, and all ten then passed.
