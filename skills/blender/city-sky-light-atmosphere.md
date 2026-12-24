# Sky, sun, atmosphere and night for a city

Verified: 2026-12-13 (bpy 5.3.1, run headless; manual 5.3). Defaults
below are read from a factory scene on 5.3.1 unless marked.

Read for: lighting a city the way a landscape is lit: sky model,
sun, haze and distance, HDRI, fog and volumes, and night with
thousands of lit windows. Colour management is in colour-ocio-aces.md;
the general light recipes in three-d-lighting-camera.md.

## 1. The sky model

- **Decision rule**: the Sky Texture node set to Multiple Scattering
  for every daylight city. It is the most accurate model because it
  accounts for multiple bounces in the atmosphere; Single Scattering,
  Preetham and Hosek/Wilkie are legacy and may be removed [S401].
  Check the model list on the installed version before a job: 5.3.1
  offers all four (`SINGLE_SCATTERING`, `MULTIPLE_SCATTERING`,
  `PREETHAM`, `HOSEK_WILKIE`) [S40].
- **Default**: sun elevation 24 degrees for a morning or late
  afternoon city; 8 degrees or less for golden hour; Air 1 and
  Aerosols 1 (the manual says a value of 1 is roughly urban city air
  and urban aerosols); Ozone 1; Sun Disc on; Altitude set to the
  camera's height in the scene, not zero, for an aerial [S401].
- **Depart when**: the shot must match a plate or a brand sky; then
  an HDRI (section 3) or a graded sky replaces the model, and the
  light, haze and night rules here still apply.
- Gulf light carries dust. Raise Aerosols above 1 for a hazy
  afternoon and lower it after rain; the manual defines the scale
  only in its anchors (0 none, 1 urban), so confirm a value by eye.
  [judgment]
- **Trap**: Single and Multiple Scattering skies are very bright by
  default; lower the scene Exposure under Colour Management to fix it
  [S401]. The script `scripts/build-tower-block.py` sets exposure
  to minus 3 for day [S40]. A white city and a washed sky mean this
  step was skipped.
- **Trap**: the sun's direction is the Sun Elevation and Sun
  Rotation inputs of the node. A separate Sun light at another angle
  gives two shadows.

## 2. Sun disc, sun light, and shadows

- The sky node can light the scene with its own sun disc (Sun Disc,
  Sun Size, Sun Intensity) [S401]. That is enough for a city.
- Use a Sun light object only when the shot needs control the sky
  cannot give (a cooler key for a stylised grade). Match its angle to
  the sky's sun, or switch the disc off, and never run both at full
  strength. [judgment]
- Sun Size is the angular diameter in degrees; a larger disc gives
  softer shadow edges at the foot of towers [S401].

## 3. HDRI against procedural sky

A Blender sky is a render, a road we use: it may show in frame, judged
beside a studied example. Only web code draws no sky.

- **Decision rule**: procedural sky for a made-up city and any
  time-of-day animation; an HDRI only to match a plate or to give
  chosen reflections. [judgment]
- Poly Haven assets, HDRIs among them, are CC0: any purpose,
  including commercial work [S417]. They are recorded here as facts only. We
  build the sky and lamps
  ourselves and use no downloaded HDRI. Record each file name in the job note
  even though CC0
  asks for no credit.
- **Trap**: an HDRI of a European overcast sky over a Gulf skyline.
  The dust, the white-blue horizon and the sun angle belong to the
  place; choose one shot at a similar latitude. [judgment]
- **Trap**: an HDRI of 8K rotated until the sun sits where the
  shadows should be is a hack that breaks on a camera move. The sky
  node's sun follows the numbers.

## 4. Distance, haze and aerial perspective

- The sky node gives the sky; the city's distance haze is separate.
  Distant towers should be lighter, bluer and lower in contrast.
- **Option A, mist pass**: enable the Mist pass (`use_pass_mist`) and
  set World mist start, depth and falloff; in the compositor, mix a
  haze colour by the mist value [S40]. Cheap, adjustable after the
  render, and not physically scattered.
- **Option B, world volume**: a thin Volume Scatter in the World
  output. Physically correct and costly, and it affects the sky.
- **Decision rule**: A for a flythrough and for anything that needs
  a grade after the render; B only for a hero frame where light
  shafts or fog are the subject. [judgment]
- **Trap**: haze added in the compositor after the denoiser is
  clean; haze from a volume is denoised with the rest and can smear
  window detail. Check at 100 per cent.

## 5. Fog and volumes at scale

- Cycles volumes use null scattering by default, which is unbiased
  with fewer artefacts and can be noisier; Biased uses ray marching
  with a step rate and maximum steps [S405]. 5.3.1 reports Biased
  off, step rate 1.0 and Volume Guiding on (probability 0.5) [S40].
- **Trap**: Volume bounces read 0 on 5.3.1, so a fog renders with
  single scattering only [S40]. Raise it to 1 or 2 for a fog that
  glows around lamps; each step costs time.
- For a large fog bank, lower the step rate cost by raising the step
  size; render time falls and detail is lost [S405]. A fog of
  hundreds of metres needs no fine detail.
- **Trap**: a fog volume as a giant cube scaled over the city. It
  traces rays through all of it. Use a slab that covers the camera
  and the lowest 80 m. [judgment]

## 6. Night cities

- Sun elevation below the horizon (the script uses minus 8 degrees)
  and the sky strength lowered to about 0.6 gives a blue-hour sky
  [S40]. Stars are not part of the sky node; use a procedural noise
  threshold [S417]. [judgment]
- **Windows**: emissive materials, with Emission Strength above zero,
  on a share of windows chosen by hash of the floor and column
  (building file) [S40]. Colour mix: warm (about 3000 K) in 80 per
  cent, cool white in 20 per cent. [judgment]
- **Trap**: emission left at default. The Principled BSDF emits
  nothing until strength is raised.
- **Light tree**: Cycles samples lights through a light tree that
  weighs distance and brightness; it does not account for custom
  falloff, ray visibility or complex texture-driven shader setups,
  which can raise noise [S402]. Measured on 5.3.1 at 640 by 360:
  400 point lights, 16 samples, error against a 512-sample reference
  0.0421 with the tree and 0.0542 without; time at 64 samples
  22.4 s against 19.9 s [S40]. Keep it on: the tree costs about a
  tenth more per sample and cuts error by about a fifth here.
- **Trap**: an emissive window shader driven by a texture network is
  one the light tree handles poorly [S402]. Keep the emission input a
  flat colour times a mask; do textures in the Base Color only.
- **Light linking**: restrict a light's influence to a receiver
  collection, and use a shadow blocker collection to choose what
  casts its shadows [S408]. Use it to keep a street lamp from
  lighting a tower 300 m away, and a hero light to hit one tower
  only. [judgment]
- Street lamps: point or spot lights at 400 to 1,000 W equivalent on
  5.3.1 scale are a start; set the shadow radius to the lamp head
  size (0.15 m). [judgment] A new light's soft size is 0 m on
  bpy 5.3.1 [S19006], so set it.
- Lit windows beyond 400 m are sub-pixel dots at 1080p: they add
  noise and no look. Fade their strength with distance or bake them
  into a far-tower texture. [judgment]

## 7. Light paths and fireflies

- Defaults on 5.3.1: 12 total bounces, diffuse 4, glossy 4,
  transmission 12, transparent 8, volume 0, clamp indirect 10, direct
  0 [S40]. Glass towers use transmission bounces (city-materials-at-
  scale.md).
- A city mostly needs direct light and a few bounces. Drop diffuse
  to 3 and total to 8 in a trial and compare; keep it if the shadow
  sides of towers keep their glow from the pavement. [judgment]
- Clamp indirect light before raising samples; it limits fireflies at
  the cost of bright reflections [S404].
- **Trap**: clamping direct light to kill noise darkens the sun disc
  in glass reflections. Clamp indirect only.

## Which approach fits

Say which approach was chosen, why, and why the near ones do not
(LEDGER 4gx).
- **Multiple Scattering sky**: fits made-up cities and time-of-day
  moves. **HDRI**: fits matching a plate or chosen reflections; does
  not fit a moving sun.
- **Mist-pass haze**: fits a graded film. **World volume**: fits a
  hero still where fog or shafts are the subject.
- **Emissive windows**: fit many lit windows. **Real lights**: fit
  street lamps and hero lights; they do not scale to windows.
- **Light linking**: fits a lamp that must not light far towers.
  **Lower strength**: fits when no light may be shut out.

## Quality gate

The job note holds: sky model, elevation and rotation, Air, Aerosols,
Ozone and Altitude, exposure, HDRI file names and licence, haze
method, volume bounce count, count of emissive windows and lights,
the light-tree setting, and a 100 per cent crop of the sky edge and
a lit window.
