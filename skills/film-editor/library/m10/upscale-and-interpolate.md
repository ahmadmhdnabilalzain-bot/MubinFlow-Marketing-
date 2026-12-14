# Upscaling and frame interpolation

Verified: 2026-12-14. Topic T51. Generated footage and supplied clips
often arrive below the delivery size or at the wrong rate. This file
gives the classic filters, a measured comparison and the rule for when
to refuse the shot. The generation models that upscale are in
`media-generation/transformations.md`; they are not repeated here.

## Rules

1. Upscale once, at the end of the chain, from the best source. Two
   scalings blur twice.
2. A plain scale is honest; a model adds invented detail. Invented
   detail on a face, a product or lettering is a claim problem: log it
   (see `playbooks/review-claims-and-samples.md`).
3. Never interpolate frames on a shot with lettering, a logo or a fast
   whip: the result smears the letters.

## Scaler comparison (run 14 Dec 2026, FFmpeg 6.1.1)

Source: a 1920x1080 test pattern, 25 fps. Reduced to 960x540 with
`flags=area`, then scaled back up with each scaler. PSNR against the
original, higher is closer [S10900]:

| Scaler flag | PSNR |
|---|---|
| neighbor | 35.93 dB |
| bicubic | 34.90 dB |
| lanczos | 34.78 dB |
| spline | 34.77 dB |
| bilinear | 34.33 dB |

On this synthetic pattern (hard-edged flat colour) the blocky nearest
neighbour scores highest because the pattern has no fine texture; the
score does not mean it looks best. Read PSNR as a regression check, not
as taste. Pick `lanczos` for photographic content and look at the frame.
[judgment]

## Interpolation comparison (same date)

A 50 fps test pattern was thinned to 25 fps and raised again to 50 with
`minterpolate`, then compared to the true 50 fps frames:

| Mode | PSNR | Time for 2 s of 640x360 |
|---|---|---|
| dup (copy frame) | 29.77 dB | 0.25 s |
| blend | 31.92 dB | 0.26 s |
| mci (motion compensated) | 33.76 dB | 2.14 s |

`mci` is nearest the truth and about 8 times slower here; on real
footage it can tear around fast edges, so look at the result [S10900].
`framerate=fps=50` gave 28.49 dB on the same test.

## When to depart

- Slow motion is the aim: shoot or generate at the high rate; use
  interpolation only to rescue.
- Frame rates 24, 25 and 30 to 50 or 60 for platform rules: see
  `video-editing/export-and-delivery.md`; cadence is not a fix.

## Trap

Calling a generated clip "4K" after scaling. State the native size in
the cut note; the delivery file is scaled, not captured.

## Not run

Model upscalers (Real-ESRGAN and similar): the project page did not
open here, and no weights were downloaded. Judge a model result by eye
at full size and on a phone, and name the model and its licence.

## Choosing

- **lanczos or bicubic** fit a modest step (1.5x or less) on clean
  photographic footage; do not fit heavy compression artefacts, which
  the filter magnifies.
- **minterpolate blend** fits a slight smoothing on slow shots; does
  not fit hard motion, where it ghosts.
- **minterpolate mci** fits a slow pan or a product turn; does not fit
  crowds, hands or lettering.
- **A model upscaler** fits a rescue of a hero frame; does not fit
  faces under a claim or a real person's likeness without a check.
- **Regenerate or reshoot** fits anything where the fault is in the
  source; the cheapest repair is sometimes a new attempt.
