# Fire, smoke and explosions: Mantaflow, VDB and alternatives

Verified: 2026-12-14 (read in full; Blender 5.3.1 manual pages S600 to
S604, S611, S634, S635 re-read where the file cites them; bakes run in
the official Blender 5.3.1 Linux build on 4 CPU cores, no graphics card,
and re-run 2026-12-14 on two further scenes; S627 is a vendor README, read
for method only).

Read for: building a gas simulation, shading it, baking and caching
it, scaling an explosion to its size, and choosing another tool.

## Choosing

Kind of brief: what fits, what does not, and why. Say in the job note
why the chosen approach fits this brief and why its near alternatives
do not (LEDGER 4gx).

- Hero fireball near camera: Mantaflow gas with noise fits; a baked
  library clip does not (cannot match the camera and scale).
- Distant plume or smoke: low divisions without noise fits; high
  divisions waste time.
- Product-scale flame (lighter, candle): small domain, fine cells fits;
  a large-blast recipe does not.
- Fast approval: no-noise bake first fits; baking noise first does not.
- Liquids and splashes belong to another file; gas settings do not
  apply.

## Map

When you start a gas sim, read "Set up the domain". For flames, read
"Flow and fire". For a believable blast, read "Explosion recipe". For
render look, read "Shading and render". For other tools, read
"Alternatives". Cost and disk are in sim-caches-and-cost.md.

## Warning: the bpy wheel cannot bake

In the `bpy` 5.3.1 wheel (Linux, Python 3.13) every Mantaflow bake
failed: smoke, fire and liquid raised `AttributeError: 'LevelsetGrid'
object has no attribute 'setConst'` from the generated solver script
[S620]. The same scene baked in the official Blender 5.3.1 Linux
binary run with `-b` [S621]. Rule: bake gas and liquid with the
full Blender binary, not the module. Test one 10-frame bake first on
every new image or machine. The lead's engine owner should know. [S620]

## Set up the domain

- The domain is the bounding box of the object; the fluid cannot leave
  it [S600]. Make it just big enough; big domains need more divisions
  and longer bakes [S600].
- Resolution Divisions are the cells along the longest side. A 1 m
  cube at 64 divisions needs 128 for a 2 m cube to match [S600].
  Starting point: size the cell, not the count. Cell size 2 to 5 cm for a hero
  fireball close to camera, 10 to 20 cm for a distant plume. [judgment]
- Time Scale: below 1 is slow motion; above 1 faster [S600]. Adaptive
  time steps and CFL: a higher CFL means fewer steps and faster bakes
  but less accuracy in fast flow; lower CFL and raise Timesteps Maximum
  for a fast blast [S600].
- Adaptive Domain shrinks the box to the gas and saves time; give a
  Margin of several voxels for fast gas or it is cut off [S604].
- Empty Space (a threshold) trims empty voxels and with OpenVDB also
  cuts cache size [S600].
- Border Collisions choose which sides let gas leave. Open the top and
  sides for outdoors; close the floor [S600].
- Trap: a domain scaled non-uniformly at object level. Apply scale; the
  solver uses the box shape [S600]. [judgment]

## Flow and fire

- A flow object has a type (Smoke, Fire plus Smoke, Fire) and a
  behaviour (Inflow adds, Outflow removes, Geometry turns the mesh into
  fluid) [S602]. Starting point for a burst: Fire plus Smoke, Inflow, with
  "Use Flow" keyed on for 3 to 8 frames (a source left on is a
  burner, not a blast).
- Fuel amount: larger gives bigger flames; Density: smoke [S602].
  Reaction Speed in the domain: larger gives smaller flames,
  smaller gives larger [S600]. Flame Smoke adds burnt-fuel smoke [S600].
- Initial Temperature versus the domain's Buoyancy Heat decides if the
  gas rises [S600][S602]. Buoyancy Density above 0 makes light gas
  rise [S600].
- Vorticity: more small swirls. 0.0 to 0.2 gives smooth plumes; fireballs
  want 0.3 to 0.8 (judgment); flame-only vorticity can differ [S600].
- Initial velocity: inherit the source's motion, add Normal velocity
  for a burst outward [S602]. For fast sources raise Sampling Substeps
  or the emission has gaps [S602].
- Emit from a vertex group or a texture to shape the source [S602];
  from an emitter particle system for sparks and trails (only emitter
  systems add smoke) [S602].
- Temperature Maximum and Minimum change how fast flames rise [S600].
- Noise: wavelet noise adds fine detail without changing the main
  motion; Upres Factor, Strength, Scale and Time (use it as a seed to
  vary copies) [S603]. Resolution Divisions and Upres are not
  equivalent; a low base grid with a large Upres gives pyroclastic
  plumes [S603].
- Measured price of noise: fire and smoke, 24 frames, base 64 and the
  default Upres, 55.7 s and 253 MB against 15.3 s and 91 MB without
  [S621]. Two
  other scenes re-run 2026-12-14 gave 3.7 and 3.2 times the time with
  noise, so the ratio holds where the absolute figures do not
  (sim-caches-and-cost.md, Measured) [S621]. Starting point: bake without noise,
  approve the motion, then bake
  noise (Modular cache) only for the shots that need it.

## Explosion recipe

Method (studios stack elements; the BlastFX README, a paid product we only
study, lists the same stack: fireball burst, rising column, ground surge,
shock-raised dust, debris, fire light, delayed camera shake, exposure and heat
distortion [S627]):
1. Fireball: a Fire plus Smoke flow, burst 3 to 8 frames, Normal velocity
   outward, domain vorticity 0.4 to 0.8. [judgment]
2. Column: a second flow, smoke only, longer, with buoyancy.
3. Ground surge and dust: a flat ring flow at the floor, low buoyancy,
   and a separate Smoke flow for dust, higher density. [judgment]
4. Debris and sparks: rigid pieces (destruction.md) and particles with
   emission; they must leave the fire, not sit in it.
5. Light: a point light at the fireball, animated: peak in 2 to 4 frames,
   falloff in 12 to 24 frames; bright light on nearby walls sells the
   blast more than the fire does. [judgment]
6. Shock wave: an expanding thin sphere or ring, shown as distortion in
   the compositor (Displace), not as a visible shell. [judgment]
7. Camera shake and sound delayed by distance: sound travels about 343
   m/s, so 100 m is 0.29 s, 7 frames at 24 fps. The picture comes first.
   [judgment]
- Scale rule: velocities grow with the square root of size (Froude
  similarity, the scaling BlastFX uses [S627]). A 20 m fireball
  unfolds about 4.5 times slower than a 1 m one: set Time Scale near
  0.22 and render at more frames. A big blast at small-blast
  speed looks like a toy. [S627][judgment]
- Trap: gas that stops dead at the domain edge. Open that border or
  enlarge the box [S600].

## Shading and render

- Principled Volume: scattering, absorption and blackbody emission in
  one node; Density Attribute "density", Colour Attribute "color",
  Temperature Attribute "temperature"; Blackbody Intensity 1 is
  physically accurate [S611]. Starting point for fire: blackbody 1, then adjust
  Temperature or exposure. Defaults read on 5.3.1 (2026-12-14): Density
  Attribute is `density`, Colour Attribute is empty and Temperature
  Attribute is `temperature`, but Blackbody Intensity is 0, so a fire
  renders dark until it is set to 1 [S40].
- Cycles uses null scattering by default (unbiased, noisier); Biased
  uses ray marching with Step Rate and Max Steps, which trade detail
  for time [S635]. Volume bounces in Light Paths [S634]. Starting point:
  unbiased for hero shots; Biased with step rate 2 to 4 for previews.
- Fireballs need highlight roll-off: use AgX or ACES so the core burns
  to white instead of a flat orange (colour-ocio-aces.md). [judgment]
- EEVEE renders volumes faster and is acceptable for distant smoke; hero
  fire in Cycles. [judgment]
- Trap: smoke lit with nothing behind it looks grey and flat. Backlight it,
  and give a ground bounce.

## Caches

- Cache type: Replay, Modular (bake base, noise, mesh, particles
  separately) or All [S601]. Starting point: Modular for hero shots (so noise
  can be rebaked), All for fast jobs. Bake All cannot be paused; the
  Resumable option writes extra data, so avoid it at high resolution
  [S601].
- Format: OpenVDB (one .vdb per frame, with compression Zip or Blosc
  and precision Full, Half or Mini) or Uni [S601]. Starting point: OpenVDB, Half
  precision, Blosc. Measured: fire and smoke at 64, 24 frames: 91 MB;
  at 128: 423 MB, bake 161 s against 15 s [S621].
- Trap: render machines need the same cache path; use relative paths
  and copy the whole cache folder with the .blend.

## Alternatives

- FLIP Fluids: strong liquid add-on; the add-on code is GPL, the engine
  MIT, and some content is under a royalty-free licence in the paid
  build; the free demo is limited [S628]. For splash and pours
  (product film unit). The managing-director agent settles any purchase under
  the
  standing rules.
- Jet Fluids add-on: BSD 2-clause, last push December 2023; stale for
  5.3 [S629]; reject.
- VDBLab: a paid add-on that sets up Mantaflow for explosions [S633];
  reject (no purchases).
- sketch3d FX: MIT-licensed Python explosions from baked VDB layers
  [S626]; study and test.
- Method sources only: [repos-vehicles-action.md](repos-vehicles-action.md).

## FFmpeg finish

Image sequence to ProRes or H.264 with
[FFmpeg assembly](../../../motion-design/tool-ffmpeg-assembly.md);
add glow in the compositor or with `gblur` and a screen blend;
see lens-and-finish-effects.md.

## Quality gate

Pass when: a 10-frame test baked in the full binary; domain with margin
and open borders; blackbody checked; flash light animated; scale rule
applied; cache path relative; three frames timed.
