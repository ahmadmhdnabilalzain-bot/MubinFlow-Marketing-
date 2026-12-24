# Questions: vehicles and action (B2), selection

Selection questions: given a brief, which approach and why not the
others (LEDGER 4gx).

### Q636 (expert)
A client wants a 30 s rental-car reel with one hero SUV on a coast road.
Choose the movement method and say why not the others.

Expected answer: Follow Path with a driven distance (art-directed, wheels
cannot slip, retimed by one curve). Not physics: it cannot hit marks and is
unstable. Not hand-keyed position: speed varies and wheels slide. Not an add-
on rig: untested on 5.3.
File: `skills/blender/library/vehicles-action/vehicle-motion-paths.md`

### Q637 (expert)
A brief wants a car to hit a barrier and break it. Choose the approach and say
why not the others.

Expected answer: Path drive, then turn Animated off at impact so physics takes
over; barrier pre-fractured with glue. Not a fully physical car (no vehicle
solver); not keyed debris (looks fake); not a free collapse (cannot hit the
beat).
File: `skills/blender/library/vehicles-action/destruction.md`

### Q638 (expert)
A 10 s film needs a slow-motion bullet hit. Choose how to get the slow motion
and why not interpolation.

Expected answer: Render the slow section at 3 to 5 times the rate, shutter
0.5, ramp with setpts. Not minterpolate: it warps edges and fast detail; not
stretching 24 fps blur, which smears. Budget 5x the frames.
File: `skills/blender/library/vehicles-action/speed-cues-and-camera.md`

### Q639 (expert)
A distant smoky plume behind a skyline and a hero fireball near camera: choose
resolution and noise for each, with reasons.

Expected answer: Plume: low divisions (cells 10 to 20 cm), no noise, since
detail is not seen. Fireball: finer cells (2 to 5 cm), base motion approved
first, then noise baked in Modular. Not noise everywhere: 3 to 4 times the
time and the disk.
File: `skills/blender/library/vehicles-action/fire-smoke-explosions.md`

### Q640 (expert)
A laser-tag promo wants a bright neon look on a small budget. Choose engine
and spark method and say why not Cycles volumes.

Expected answer: EEVEE with emissive streaks and compositor glow; particles
for 50 sparks or fewer. Cycles volumes cost far more for detail the stylised
look does not need.
File: `skills/blender/library/vehicles-action/shooter-style-action.md`

### Q641 (expert)
A night street scene needs long light streaks on the road. Choose the road
shader and camera, and say why not a rough dry road.

Expected answer: Dark base with a Coat water film (IOR 1.33, roughness near 0,
puddle mask) and a low camera under 1.2 m with large lights. A rough dry road
scatters light, so no long streaks.
File: `skills/blender/library/vehicles-action/vehicle-materials-lighting.md`
