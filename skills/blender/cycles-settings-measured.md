# Cycles settings: measured trade-offs and choosing

Verified: 2026-12-14 (bpy 5.3.1, run headless on 4 CPU cores, no GPU).

Read for: what each Cycles setting costs and buys, measured, and which
setting to use for which brief. The full parameter list is in
[cycles-settings.md](cycles-settings.md); engine and price choices are in
[render-engines-and-cost.md](render-engines-and-cost.md).

Fits: what each Cycles setting costs and buys, measured, and which setting to
use for which brief.

Not for: the full parameter list (cycles-settings.md) or engine and price
choices (render-engines-and-cost.md).

## Re-read 2026-12-14 and measured trade-offs

All 110 settings in cycles-settings.md were compared with `bpy`
5.3.1 on that date: names, types and defaults matched, and no Cycles scene
property of 5.3.1 is missing from this file [S13921].

Measured here (bpy 5.3.1, Cycles on 4 CPU cores, 480 x 270): four
spheres, two of glass, on a glossy floor lit by one area light.
Error is the root-mean-square difference from the same frame at 2,048
samples without denoising (121 s), on display-referred values, so it
shows relative size only [S13921].

| Setting | Time | Error |
|---|---|---|
| 16 samples, no denoise | 1.0 s | 0.0586 |
| 16 samples, denoised | 1.2 s | 0.0097 |
| 64 samples, no denoise | 3.9 s | 0.0278 |
| 64 samples, denoised | 4.1 s | 0.0074 |
| 256 samples, no denoise | 15.6 s | 0.0145 |
| 256 samples, denoised | 16.5 s | 0.0061 |
| adaptive 0.1, max 1,024 | 4.0 s | 0.0235 |
| adaptive 0.03, max 1,024 | 13.9 s | 0.0112 |
| adaptive 0.01, max 1,024 | 29.0 s | 0.0086 |

- Denoising 16 samples (1.2 s) beat 256 samples undenoised (15.6 s)
  on this error: the denoiser is the cheapest quality in the file.
  Its error then flattens near 0.006 to 0.007: more samples after
  that buy little, and what remains is the denoiser's smoothing.
- Adaptive threshold 0.01 cost 7 times threshold 0.1 for a fall in
  error from 0.0235 to 0.0086; the middle (0.03) gave 0.0112 at
  14 s. A film's default of 0.02 to 0.03 sits on that knee.
- A second scene, 200 point lights, 64 samples, against its own
  1,024-sample reference (203 s): light tree on 12.5 s, error 0.0349;
  off 10.6 s, error 0.0390. The tree cost 18% more time and gave 11%
  less error here; it earns more as lights multiply and when lights
  are far from the surface.
- Denoiser quality FAST, BALANCED and HIGH cost the same (12.6, 13.0,
  13.0 s) and gave errors 0.0126, 0.0125, 0.0120: leave HIGH on.
- Denoise input passes: RGB only 12.9 s, error 0.0131; with albedo
  13.9 s, 0.0124; with albedo and normal 14.1 s, 0.0120: the two
  passes cost 9% of time for 8% less error and keep edges (default).
- Total bounces 2, 4, 8, 12 changed time only from 3.7 to 3.9 s in
  the simple scene and the mean brightness stopped changing after
  4 (0.539, 0.552, 0.553, 0.553): a scene with few surfaces gains
  nothing from deep paths; interiors, glass stacks and volumes do.
- Clamp indirect 0 (off), 10, 3, 1 gave mean brightness 0.5558,
  0.5533, 0.5482, 0.5406: every step of clamping removes energy
  (2.7% at 1). Clamp for fireflies, then compare the picture.
- Tile and device: this machine has no GPU, so GPU device, OptiX and
  tile-size costs are not measured here.

Trap: judging a sample setting on a 480 px proof. Noise scales with
the image: view a 100% crop of the real frame size before locking
the samples.

## Choosing

- A film shot, many frames: noise threshold 0.02 to 0.03, max
  samples 256, denoise on with albedo and normal; not 4,096
  samples (the default) with threshold 0.01.
- A locked hero still: threshold 0.01 and 1,024 or more samples;
  not the film setting, for that frame only.
- A scene with many lights (windows, lamps, signs): light tree on;
  not off to save time.
- Fireflies: clamp indirect first, then lamp strengths; not more
  samples, which only reduces them slowly.
- A viewport or draft: low samples with the preview denoiser;
  never the final settings.
- Near alternative: EEVEE where the look is not path-traced
  (render-engines-and-cost.md).
