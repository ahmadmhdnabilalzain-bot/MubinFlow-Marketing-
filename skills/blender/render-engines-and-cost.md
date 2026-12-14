# Render engines and cost

Verified: 2026-12-10 (Blender 5.3; RunPod prices read the same day).

Read for: choosing Cycles or EEVEE, setting samples and denoising,
and pricing a render on a rented graphics-card machine.

## Choose the engine

- **EEVEE** is a real-time rasteriser, not a path tracer; Cycles is
  more physically accurate [S26]. EEVEE's screen-space effects use
  only what is inside the view and one layer of depth; blended
  materials do not work with raytracing; only one refraction event is
  modelled correctly; depth-of-field and shadows have known leaks
  [S25].
- **Cycles** for: glass, liquid, gloss and chrome; interiors lit by
  bounce light; caustic-like effects; dispersion in glass or gems
  (new in 5.3) [S7]; any frame that must match photography.
- **EEVEE** for: motion graphics, flat-lit and stylised work, 3D
  type on a plain ground, layers that will be graded heavily, and
  previews of Cycles scenes.
- Decision rule: render one hero frame in both; if the viewer cannot
  tell them apart at 100%, use EEVEE for the film. [judgment]
- Mixed: Cycles for hero shots, EEVEE for the rest, one look
  (same view transform, same grade) so cuts do not jump.

## Cycles settings that matter

- **Adaptive sampling**: enable the noise threshold; Cycles stops
  sampling pixels that have converged [S27]. Typical: 0.05 for a
  draft, 0.01 for final, 0.005 for a hero frame; max samples a
  ceiling, not a target. [judgment]
- **Denoise**: Open Image Denoise or OptiX; with the "render"
  denoiser Blender prefers OpenImageDenoise over OptiX [S27].
  Prefilter and quality settings trade speed for detail [S27].
  Denoising passes (albedo, normal) keep detail [S32].
- **DLSS** is a viewport denoiser on NVIDIA GPUs and needs driver 620
  or newer [S7]; it is not a final-render tool. Do not count on it
  in a job.
- **Device**: pass `--cycles-device OPTIX` or `CUDA`; add `+CPU` to
  use both [S2]. A supported GPU is enabled under CUDA or OptiX in
  the Cycles device preferences [S28]. Confirm `deviceUsed` in the report
  (engine-support.md): a silent CPU fallback can multiply cost by
  ten or more. [judgment]
- **Light paths**: fewer bounces for exteriors and graphics; clamp
  indirect light to kill fireflies rather than raising samples.
- **Resolution**: render at the delivery size (1080 x 1920 for Reels
  and Stories); render 4K only when the client's brief asks for it in
  writing; cost scales with pixels, so 4K costs about four times
  1080p. [judgment]

## EEVEE settings that matter

- Soft shadows on; raytracing only on the elements that need it.
- Motion blur and depth of field from the engine for hero shots;
  otherwise in the compositor (lens-and-finish-effects.md).
- Thin walls leak light; give objects thickness [S25].

## Pricing the rented machine

Prices read on 2026-12-10 (Secure Cloud, per hour, billed per
second, no commitment) [S23][S24]:
- RTX 4090, 24 GB: USD 0.89
- L40S, 48 GB: USD 1.09
- A100 PCIe, 80 GB: USD 2.09

Formula: cost = frames x seconds per frame / 3,600 x price per hour.
Convert to AED at 3.6725 per US dollar (Central Bank of the UAE,
updated 10 Dec 2026, centralbank.ae exchange rates page); round up.

Worked example (a 30-second, 25 fps packshot film, 750 frames, on an
L40S at USD 1.09 an hour):
- EEVEE at 3 s a frame: 2,250 s, 0.63 h, USD 0.68, about AED 2.5.
- Cycles at 45 s a frame, denoised: 33,750 s, 9.4 h, USD 10.2, about
  AED 38.
- Two full re-renders for notes triple it. Add 20% for boot, upload
  and failures. [judgment]
The seconds-per-frame figures are examples; measure your scene.

Procedure:
1. Render three frames (first, hardest, last) on the target machine.
2. Take the slowest frame time, multiply by frame count and divide by
   3,600; apply the price; add 20%.
3. If the estimate exceeds the approved budget, cut cost in this
   order: noise threshold up one step, resolution to destination,
   samples down, EEVEE for non-hero shots, shorter shots.
4. Pick the card by memory first, price second: a scene that does
   not fit in 24 GB needs the 48 GB card [S24].
5. The machine is driven through Runpod's API, which limits requests
   per minute, hour and day; read the current figures on its
   overview page before a batch of jobs [S41].
6. Stop the machine when the job ends. A running idle pod is the
   most expensive mistake on the page.

## Failure modes

- Cost estimate low by 3x: only an easy frame was timed.
- Out of memory: textures at 8K; reduce or use the larger card.
- Fireflies: clamp, or lower light-path bounces; more samples is the
  slow fix.
- Render differs from the preview: EEVEE preview of a Cycles scene.

## Quality gate

The job note holds: engine and why, samples and threshold, denoiser,
device used, three test timings, estimate, approved budget, actual
cost, machine stopped.

## Prices re-read 2026-12-14, and measured settings

The pricing page of the rented-GPU provider was read again today
[S13926]: RTX 4090 24 GB USD 0.89 an hour, L40S 48 GB USD 1.09,
A100 PCIe 80 GB USD 2.09, all unchanged from the figures above; the
page also lists an RTX 5090 with 32 GB at USD 1.39 an hour. The
worked costs above therefore stand. Measured Cycles trade-offs on
CPU (samples, threshold, denoiser, light tree, clamp) are in
cycles-settings.md: denoised low samples beat high samples
undenoised, and the adaptive threshold's cost climbs steeply below
0.03. No GPU was rented in this unit, so the seconds-per-frame
figures remain examples to be timed on the card chosen.

## Choosing

- Glass, gloss, a city or a skyline: Cycles on a 48 GB card; not
  EEVEE, whose screen-space effects miss what is off screen.
- A light scene that fits 24 GB: the 4090; a scene that does not fit
  48 GB: the A100; not a bigger card chosen by price alone.
- A film of many frames: denoised, threshold 0.02 to 0.03; not hero
  settings on every frame.
- More than one machine: Flamenco (repos-and-add-ons.md); not
  hand-split ranges.
- A budget that cannot take Cycles: EEVEE for far layers and
  blocking; not a lower resolution than the destination.
