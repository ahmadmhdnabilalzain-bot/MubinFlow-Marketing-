# Questions: depth wave D83

Additions of 2026-12-14 to the Blender pack: city buildings, materials
and scatter; the b4 files; vehicles and action; characters. Each answer
was read from a vendor page or run on Blender 5.3.1 or FFmpeg 6.1.1 that
day. Types: expert (E), selection (S), factual (F).

### E801
(E) A node tree must pick a near or far tower by camera distance. A
colleague adds a "Pick Instance" node and finds none. Fault?

Expected answer: On 5.3.1 Pick Instance is a switch on Instance on
Points, not a node. Turn it on, feed the distance test to the Instance
Index input, and wrap each variant with Geometry to Instance first or
nothing is picked.
File: `city-buildings-procedural.md`

### E802
(E) A tower of floors of windows reads an instance attribute in its
shader; a deeper city tree returns nothing. Why?

Expected answer: The Attribute node with type Instancer searches only up
to four layers of Geometry Nodes instancing. A tower of floors of windows
is three layers; a block of towers is four; deeper trees need the value
set another way.
File: `city-materials-at-scale.md`

### F803
(F) In the manual's figures, how much memory does one 8K, 4K, 2K and 1K
image take, and what is the first remedy for a GPU out of memory?

Expected answer: 256 MB, 64 MB, 16 MB and 4 MB; use smaller textures
first.
File: `city-materials-at-scale.md`

### E804
(E) A tower reflects the block behind the camera and shows only a blur in
EEVEE. Is that a bug, and what are the fixes?

Expected answer: No. EEVEE ray tracing is off by default on 5.3.1; with
Screen-Trace it traces the depth buffer and falls back to light probes
when a ray leaves the view, so the reflection is the probe's. Place probe
spheres or render the shot in Cycles.
File: `city-materials-at-scale.md`

### E805
(E) A liquid bake with the scene range set to 24 frames keeps baking past
frame 100. Why, and what is the fix?

Expected answer: The fluid cache has its own frame range, 1 to 250 by
default, separate from the scene range. Set the domain's cache end frame.
File: `b4-liquids-and-sims.md`

### E806
(E) A script bakes a liquid with the `bpy` module from PyPI and fails
with a `LevelsetGrid` error. Fix?

Expected answer: Mantaflow bakes fail in the PyPI module on 5.3.1. Bake
with the full Blender binary run with `-b`; test a 10-frame bake first on
every new machine.
File: `fire-smoke-explosions.md`

### F807
(F) Time and disk of a 24-frame, mesh-on liquid bake at 64 and 128
divisions on four cores, and the ratio?

Expected answer: 29.5 s and 115 MB at 64; 256.3 s and 573.6 MB at 128;
about 8.7 times the time and 5 times the disk. Absolute figures are
scene-specific; time your own.
File: `b4-liquids-and-sims.md`

### E808
(E) The playbook says to save EXR so the view transform is baked in, then
encode with FFmpeg. What happens and what do you do?

Expected answer: EXR holds scene-linear values; AgX is not applied to it.
A plain `format=yuv420p` clips highlights (an orange became yellow in the
test). Render 16-bit PNG for the delivery, or a generic tonemap chain as a
fallback; keep EXR for compositing.
File: `playbook-destruction-explosion.md`

### S809
(S) A 30 fps generated clip must match a 24 fps render. Which FFmpeg
route keeps the action's speed, and which stretches it?

Expected answer: `-r 24` alone resamples: frames drop, speed is kept (150
frames became 122 in the test). `setpts=PTS*1.25` with `-r 24` keeps all
frames and slows the action to 6.25 s. Choose by whether the action may
change speed.
File: `b4-generated-hybrid.md`

### E810
(E) A synthetic-blur command, `tmix` then keep every fifth frame, gives
359 frames from 360 instead of 72. Why?

Expected answer: Dropping frames with `select` leaves timestamp gaps that
the default output rate refills with duplicates. End the chain with
`setpts=N/(24*TB)`.
File: `speed-cues-and-camera.md`

### E811
(E) An 18 mm camera gives the first-person look at 90 degrees on a 16:9
frame. On a 1080 x 1920 vertical frame it looks narrow. Why?

Expected answer: With the default Auto sensor fit the 36 mm width runs
along the longer side, so 90 degrees is the vertical angle and the
horizontal one is 58.7. Set the sensor fit to Horizontal for 90 degrees
across.
File: `shooter-style-action.md`

### E812
(E) A re-run of a batch skips finished frames, yet the final film has a
broken frame. How?

Expected answer: With overwrite off and placeholders on, any existing file
is skipped. A frame left half-written by a killed job is never re-rendered.
Delete frames under a size floor before re-running.
File: `b4-daily-production-line.md`

### F813
(F) A new Principled BSDF: subsurface method, weight, and Blackbody
Intensity on a new Principled Volume?

Expected answer: Method Random Walk (not Skin), weight 0; Blackbody
Intensity 0, so a fire renders dark until it is set to 1.
File: `character-looks-photoreal.md`

### S814
(S) The brief wants a free studio rig for a mascot. The Rex rig is offered.
Use it?

Expected answer: Only after a headless test on 5.3 and with credit (CC-BY).
Its page says it needs Blender 3.3 to 3.6 and may break on others.
File: `character-modelling-retopo.md`

### S815
(S) A lifter model from research code is MIT. May a paid job use it?

Expected answer: Not when it needs the SMPL body model: that licence is
for non-commercial research and art, with commercial use by separate
licence. Study only.
File: `character-mocap-retarget.md`

### E816
(E) A lip-sync job reads the last row of a Rhubarb TSV as a cue and keys a
shape at the very end. Fault?

Expected answer: The last line is an end marker at the recording's length,
with a closed mouth (X or A). Treat it as the end, not a cue.
File: `character-lipsync.md`

### S817
(S) Doubling divisions on a gas bake: what cost to quote, and for noise?

Expected answer: Seven to eleven times the time in the two re-runs, noise
three to four times; absolute seconds vary several-fold between scenes, so
time the client's own 10 frames.
File: `sim-caches-and-cost.md`

### E818
(E) A concrete wall's mass from the Calculate Mass tool differs from the
file's 2,400 kg per cubic metre. Which is right?

Expected answer: Both are inputs: the Concrete preset gives 2,320 kg for a
1 m cube; 2,400 is a round figure. Use the preset or the client's data and
record which.
File: `destruction.md`
