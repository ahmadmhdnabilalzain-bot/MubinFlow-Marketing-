# Rendering a city: settings, memory and the price of a flythrough

Verified: 2026-12-13 (bpy 5.3.1, run headless on 4 CPU cores, no GPU;

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

manual 5.3; rented-GPU prices read 2026-12-10 [S23][S24]).
Defaults (samples, bounces, clamp, camera, clip, motion blur) re-run on
bpy 5.3.1 on 2026-12-14 and unchanged [S19006].

Read for: the Cycles settings that decide a city frame, tiling and
memory, denoising an animation, where EEVEE serves, and a costed
15-second flythrough. The general price method and the per-hour
rates are in render-engines-and-cost.md; every Cycles setting is in
cycles-settings.md.

## 1. Start from these settings

Defaults read from 5.3.1: 4,096 samples, noise threshold 0.01
(adaptive on by default), 12 total bounces, diffuse 4, glossy 4,
transmission 12, volume 0, denoiser Open Image Denoise with Albedo
and Normal passes, prefilter Accurate, quality High, tile size 2048,
light tree on, animated seed off [S40].

Setting, city default, and why:
- Max samples: 256 for a film, 1,024 for a hero still; a ceiling,
  not a target.
- Noise threshold: 0.02 for film, 0.01 for a still; adaptive sampling
  stops pixels that have converged [S402].
- Min samples: 0, which picks a value from the threshold [S402].
- Denoiser: Open Image Denoise with Albedo and Normal passes; the
  passes keep detail [S402].
- Bounces: total 8, diffuse 3, glossy 3, transmission 6; a city
  needs few. [judgment]
- Clamp indirect: 10 (default) down to 5, against fireflies from lit
  glass [S404].
- Light tree: on, for many lights and windows [S402].
- Volume bounces: 0, or 1 if fog is the subject [S405].
- Tile size: 2048, or 1024 if memory is tight [S403].
- Persistent data: on for a flythrough [S403].
- Animated seed: on with denoising (section 3). [judgment]

- **Decision rule**: render three frames (first, hardest, last) at the
  film settings, view them at 100 per cent, and move one setting at a
  time until the worst frame passes; a sample count is not set before
  that. [judgment]
- **Depart when**: a locked hero still or a close glass facade needs
  more: raise samples and lower the threshold for that frame only,
  never for the whole film. [judgment]
- **Trap**: the 4,096 default with the adaptive threshold at 0.01
  runs a hero-frame budget on every frame of a film. The cap is
  16 times the film figure; how much of it a frame uses depends
  on the noise, so time it. [judgment]
- **Trap**: raising samples to remove fireflies. They come from lit
  glass, emissive windows and bright sun in reflections; clamp
  indirect first [S404].

## 2. Memory and tiling for a city frame

- GPU memory holds the scene; textures are the first lever
  (city-materials-at-scale.md), instance counts the second
  (city-scatter-and-instancing.md) [S409].
- Tile size 2048 renders in tiles that are cached to disk to cut the
  memory of render passes; smaller tiles cut memory further and
  texture cache use, at a small speed cost [S403].
- Spatial Splits help scenes that mix large and small polygons (ground
  against window frames), with longer BVH builds [S403]. A
  city is that scene; test it on the first frame, since the build
  time is paid again whenever the scene changes between frames.
- A BVH build runs for every frame unless Persistent Data keeps it;
  with moving cars the BVH is rebuilt anyway for them. Keep the cars
  few and the towers static so the build stays small. [judgment]
- **Decision rule**: if three test frames peak above 85 per cent of
  card memory, change card or cut content before the run, because
  a later frame (a closer camera, more windows in view) is heavier.
  [judgment]
- **Trap**: an out-of-memory failure at frame 212 of 450, after hours
  of paid time. Render the worst frame by number first, the one
  nearest the densest block, and check peak memory in the log.

## 3. Denoising an animation

- Denoising uses a trained algorithm to get a cleaner image without
  more samples; with the Denoising Data pass it can be done in the
  compositor with the Denoise node instead [S402].
- **Decision rule**: denoise in the render (the setting above) for a
  film; use the compositor node only when the shot also needs a
  cleaned Noisy Image or an adjustable mix. [judgment]
- The manual advises enabling Animated Seed when rendering animations,
  because a varying noise pattern is less noticeable [S402]; it is
  off by default on 5.3.1 [S40]. Set it on. Denoised output can still
  flicker slowly on thin lit details such as window grids: test a
  10-frame strip at 100 per cent in motion, which a viewer must
  confirm. [judgment]
- **Trap**: the denoiser smears a distant window grid into a mush; add
  the Albedo and Normal passes, raise samples of the far field with
  a lower threshold, or fix it by compositing the far towers from a
  separately rendered layer. [judgment]

## 4. Where EEVEE serves

- EEVEE is a rasteriser. Its screen-space effects use only what is in
  view and one layer of depth, and blended materials do not work
  with raytracing [S25]. A city shot in which towers reflect
  towers is a Cycles shot.
- **Use EEVEE** for: layout and camera blocking; a far-field layer
  that will be composited behind a Cycles hero; night shots whose
  look is emission and bloom; and any job that cannot afford the
  Cycles price. [judgment]
- **Decision rule**: render the hero frame in both and compare at 100
  per cent; if the viewer cannot tell them apart, use EEVEE
  (render-engines-and-cost.md). For a skyline with glass the answer
  is almost always Cycles. [judgment]

## 5. Costing a 15 s city flythrough

Inputs: 15 s at 30 frames a second is 450 frames. Card: the L40S with
48 GB at USD 1.09 an hour, chosen for memory first [S24]; the RTX 4090
at USD 0.89 and 24 GB suits a light scene and the A100 at USD 2.09
and 80 GB a very heavy one [S23]. Formula: cost = frames x seconds per
frame / 3,600 x hourly price, plus 20 per cent for boot, upload and
failures, converted at 3.6725 AED to the US dollar and rounded up
(render-engines-and-cost.md).

The seconds per frame below are **assumptions, not measurements**:
no GPU was rented in this unit (4gu, no rented machine). Measured on
this machine instead: the five-by-five tower block at 640 by 360 and
24 samples took 2.7 s on four CPU cores [S40]; that is a proof, not an
estimate for a city.

- Day, simple blocks, few lights: 30 s a frame, 3.75 hours on the
  L40S, USD 4.91 with the 20 per cent, AED 19.
- Dense city, night windows, glass: 90 s a frame, 11.25 hours, USD
  14.72, AED 55.
- Hero with fog, many lights and traffic: 240 s a frame, 30.0
  hours, USD 39.24, AED 145.

- The same dense night case on the RTX 4090 costs USD 12.02 (AED 45),
  on the A100 USD 28.22 (AED 104) at the same seconds per frame; the
  cards differ in speed too, so measure on the card chosen. [judgment]
- No 4K film is rendered (5ay, render-engines-and-cost.md).
- Two reruns for notes triple the figure: the dense case is about AED
  165 for three renders. [judgment]
- EEVEE at 3 s a frame for the same 450 frames costs about USD 0.49
  (AED 2): a blocking preview costs less than a coffee. [judgment]

Procedure (all in render-engines-and-cost.md): time the three test
frames on the target card, use the slowest, apply the formula, add 20
per cent, compare with the approved budget, and cut in this order:
noise threshold up one step, resolution to destination, samples down,
EEVEE for far layers, a shorter shot. Stop the machine when the job
ends. A city job that fails at the end is the dearest.

## 6. Failure modes

- Fireflies on a wet road at night: clamp indirect, lower the lamp
  strengths, or use a rough layer on the road.
- Black windows at night: emission strength left at zero.
- Towers vanish at distance: clip end too low (city-flythrough-camera.md).
- Frame time doubles midway: the camera enters the densest block;
  time the worst frame.
- Render differs from the viewport: the viewport used a lower-density
  branch (city-scatter-and-instancing.md).

## Which approach fits

Say which approach was chosen, why, and why the near ones do not
(LEDGER 4gx).
- **Cycles**: fits towers reflecting towers, glass, night. **EEVEE**:
  fits blocking, far layers, emission looks, a budget that cannot
  take Cycles.
- **Denoise in render**: fits a film. **Denoise in the compositor**:
  fits a shot that needs an adjustable mix.
- **L40S 48 GB**: fits a dense city. **RTX 4090**: fits a light
  scene that fits 24 GB. **A100**: fits a scene that does not fit 48.
- **Persistent data on**: fits a static city. **Off**: fits a scene
  whose geometry changes each frame or whose memory margin is thin.

## Quality gate

The job note holds engine and why, samples, threshold, denoiser and
passes, bounces, the memory peak of the worst test frame, three
timings, the estimate and which assumption it rests on, the budget,
and the stop time of the machine.
