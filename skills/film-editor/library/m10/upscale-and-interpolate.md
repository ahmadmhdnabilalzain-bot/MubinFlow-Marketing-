# Resizing and frame interpolation

Verified: 2026-12-14. Topic T51. Generated footage and supplied clips

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

often arrive below the delivery size or at the wrong rate. This file
gives the classic filters, a measured comparison and the rule for when
to refuse the shot. In a film the only enlargement is a plain resize of
720p to 1080p: no generation upscaler and nothing past 1080p or 1920
wide (5ay). Still pictures may be larger.

## Rules

1. Resize once, at the end of the chain, from the best source. Two
   scalings blur twice.
2. A plain resize is the only film route; a model upscaler adds invented
   detail and is not used on a film (5ay).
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
- 24 fps is for cinematic film; other movement is 30 to 60 new frames
  (5ai). A clip is conformed by true in-between frames, never repeated
  frames, else the take is refused; cadence is not a fix.

## Trap

Calling a resized clip larger than it is. State the native size in the
cut note; the delivery file is resized, not captured.

## Choosing

- **lanczos or bicubic** fit a modest step (1.5x or less) on clean
  photographic footage; do not fit heavy compression artefacts, which
  the filter magnifies.
- **minterpolate blend** mixes two frames and does not make a new in-between
  frame; it does not stand in for a conform.
- **minterpolate mci** fits a slow pan or a product turn; does not fit
  crowds, hands or lettering.
- **Regenerate, or ask the client for new footage,** fits anything where
  the fault is in the source; the cheapest repair is sometimes a new
  attempt.
