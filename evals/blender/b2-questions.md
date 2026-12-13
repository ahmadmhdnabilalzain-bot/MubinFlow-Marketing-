# Questions: vehicles and action (B2)

Technical questions with keys. Marked (expert) ones test depth. No
hands-on task is set (LEDGER 4gs).

### Q601
Which shutter value gives a 180 degree film look at any frame rate in Blender,
and what is it measured in?

Expected answer: 0.5, measured in frames of the scene frame rate
(motion_blur_shutter). Position Center is the usual choice. At 24 fps it is
1/48 s; at 120 fps it is 1/240 s.
File: `skills/blender/library/vehicles-action/speed-cues-and-camera.md`

### Q602
A car drives along +Y. What driver expression turns a wheel of radius 0.34 m
without slip, and on which axis?

Expected answer: -dist / 0.34 on rotation X, where dist is the metres
travelled. Angle = distance / radius; the sign is minus for travel along +Y
(tested: after 123.96 m the wheel read -364.58 rad).
File: `skills/blender/library/vehicles-action/vehicle-modelling-rigs.md`

### Q603
Why does a car on a Follow Path constraint sit away from the road?

Expected answer: The constraint adds the owner's own world position and
rotation to the curve position. Zero the object's location and rotation first
(Alt-G, Alt-R).
File: `skills/blender/library/vehicles-action/vehicle-motion-paths.md`

### Q604
What does Cycles motion blur get wrong when the camera and lights travel with
the car?

Expected answer: It ignores the movement of lights in world coordinates, so
lights that move with the camera give wrong blur. Keep lights still or accept
and test it.
File: `skills/blender/library/vehicles-action/speed-cues-and-camera.md`

### Q605
Which Principled BSDF layer builds lacquer, and where do metallic flakes go?

Expected answer: The Coat layer (weight 1, roughness 0 to 0.05, IOR about
1.5). Flakes go into the base Normal as bump, not the Coat Normal, so the
lacquer stays smooth.
File: `skills/blender/library/vehicles-action/vehicle-materials-lighting.md`

### Q606
In a Blender gas domain, what does a larger Reaction Speed do to flames?

Expected answer: It makes them smaller: fuel burns before it travels far.
Smaller values give larger flames.
File: `skills/blender/library/vehicles-action/fire-smoke-explosions.md`

### Q607
A 1 m cube domain uses 64 Resolution Divisions. What does a 2 m cube need for
the same cell size?

Expected answer: 128. The divisions are counted along the longest side, so a
larger domain needs more for equal resolution.
File: `skills/blender/library/vehicles-action/fire-smoke-explosions.md`

### Q608
What do the two Blender fluid cache formats store, and which is the default?

Expected answer: OpenVDB (default): all grids and particles in one .vdb file
per frame, with Blosc or Zip compression and Full, Half or Mini precision.
Uni: Blender's own format, one .uni file per simulation object.
File: `skills/blender/library/vehicles-action/fire-smoke-explosions.md`

### Q609
A script calls bpy.ops.fluid.bake_all() and nothing useful is cached. Which
setting is the default trap?

Expected answer: cache_type defaults to Replay, which bakes only as the
timeline plays. Set it to ALL or MODULAR (and the frame range inside the cache
Start and End).
File: `skills/blender/library/vehicles-action/sim-caches-and-cost.md`

### Q610
What are the default rigid body world substeps and solver iterations in bpy
5.3.1?

Expected answer: 10 substeps per frame and 10 solver iterations; speed 1.0;
split impulse off.
File: `skills/blender/library/vehicles-action/destruction.md`

### Q611
What is the smallest comfortable rigid body size, and why?

Expected answer: About 20 cm across. Smaller bodies are unstable; scale up the
scene or merge pieces.
File: `skills/blender/library/vehicles-action/destruction.md`

### Q612
How do you make a driven car crash by physics?

Expected answer: Animate it with Animated on, then turn Animated off on the
impact frame; the engine takes over with the last position and velocities.
Bake to keyframes to edit it.
File: `skills/blender/library/vehicles-action/vehicle-motion-paths.md`

### Q613
Why do fast, small rigid bodies pass through a mesh collision shape?

Expected answer: A mesh shape is made of triangles with no thickness. Use
convex hulls, add collision margin or raise substeps.
File: `skills/blender/library/vehicles-action/destruction.md`

### Q614
How long should a muzzle flash last at 24 fps?

Expected answer: 2 to 4 frames, with a different rotation and size on each
shot, and a matching 3-frame light pulse.
File: `skills/blender/library/vehicles-action/shooter-style-action.md`

### Q615
Which focal length gives a 90 degree horizontal field of view on a 36 mm
sensor width?

Expected answer: 18 mm: focal length = 18 / tan(FOV / 2). 75 degrees is 23.5
mm, 100 degrees 15.1 mm, 110 degrees 12.6 mm.
File: `skills/blender/library/vehicles-action/shooter-style-action.md`

### Q616
Which Principled Volume values give physically accurate fire?

Expected answer: Blackbody Intensity 1, Temperature Attribute 'temperature'
(and Density Attribute 'density', Colour Attribute 'color').
File: `skills/blender/library/vehicles-action/fire-smoke-explosions.md`

### Q617
What is the licence of Poly Haven assets, and what does that allow?

Expected answer: CC0: any purpose including commercial work, no credit needed.
Check each asset page.
File: `skills/blender/library/vehicles-action/repos-vehicles-action.md`

### Q618
Camera Shakify: what licences apply and what Blender version?

Expected answer: Code GPL-3.0, shake data CC0. Extension 0.5.1 needs Blender
4.4 or later. The curves it makes are ordinary F-curves.
File: `skills/blender/library/vehicles-action/repos-vehicles-action.md`

### Q619
Why is the Smashing add-on rejected?

Expected answer: Its repository has no licence file, so all rights are
reserved by default, and it targets Blender 2.91.
File: `skills/blender/library/vehicles-action/repos-vehicles-action.md`

### Q620
What are atempo's limits, and how do you speed audio 3x cleanly?

Expected answer: Tempo 0.5 to 100; above 2 it skips samples. Chain two:
atempo=sqrt(3),atempo=sqrt(3).
File: `skills/blender/library/vehicles-action/speed-cues-and-camera.md`

### Q621
Why can minterpolate not be trusted on a car shot?

Expected answer: mci motion-compensated interpolation warps spokes and edges
where motion is fast; use it for 1.5x or less on smooth content, or render
real frames.
File: `skills/blender/library/vehicles-action/speed-cues-and-camera.md`

### Q622
When does a single-sided car window need Thin Wall?

Expected answer: When the glass is one surface, not a thick solid: without
Thin Wall it refracts twice and goes dark.
File: `skills/blender/library/vehicles-action/vehicle-materials-lighting.md`

### Q623
How do you build a wet asphalt road in a Principled BSDF?

Expected answer: Darken the base colour by 30 to 50 per cent and use Coat as
the water film: weight from a puddle mask, roughness near 0, IOR 1.33.
File: `skills/blender/library/vehicles-action/vehicle-materials-lighting.md`

### Q624 (expert)
The bpy 5.3.1 wheel fails every Mantaflow bake. What is the error and the rule?

Expected answer: AttributeError: 'LevelsetGrid' object has no attribute
'setConst' from the generated solver script. Bake with the official Blender
binary run with -b.
File: `skills/blender/library/vehicles-action/fire-smoke-explosions.md`

### Q625 (expert)
Why is SPEEDZONE not usable on 5.3?

Expected answer: Its manifest declares Blender 4.3 to 5.1 only. Rebuild the
speed control with the path script.
File: `skills/blender/library/vehicles-action/repos-vehicles-action.md`

### Q626 (expert)
What delay separates the picture of a blast from its sound at 100 m, at 24 fps?

Expected answer: Sound travels about 343 m/s: 0.29 s, about 7 frames. Delay
the shake and the sound, not the picture.
File: `skills/blender/library/vehicles-action/fire-smoke-explosions.md`

### Q627 (expert)
State the scale rule for explosions and apply it to a 20 m fireball.

Expected answer: Velocities scale with the square root of size (Froude
similarity). A 20 m fireball is about 4.5 times slower than a 1 m one, so Time
Scale near 0.22 and more frames.
File: `skills/blender/library/vehicles-action/fire-smoke-explosions.md`

### Q628 (expert)
Give the measured bake cost of doubling divisions from 64 to 128, and explain
the disk figure.

Expected answer: 15.3 s to 161 s (about 10.5x) and 91 MB to 423 MB (about
4.6x) over 24 frames of fire and smoke. Disk grows less than the cell count
because empty voxels are trimmed.
File: `skills/blender/library/vehicles-action/sim-caches-and-cost.md`

### Q629 (expert)
How do you tune glue so a wall stands alone yet breaks on the hit?

Expected answer: Raise the breakable threshold until it stands under gravity,
then increase in 2x steps until the impact frame breaks 30 to 60 per cent of
links; too high holds under impact, too low falls alone.
File: `skills/blender/library/vehicles-action/destruction.md`

### Q630 (expert)
Why render slow motion at 120 fps with shutter 0.5, not stretch 24 fps blur?

Expected answer: Shutter is in frames of the scene rate, so 0.5 at 120 fps is
1/240 s, the crisp look of real high-speed footage; stretched blur looks
smeared. It costs 5x the frames.
File: `skills/blender/library/vehicles-action/speed-cues-and-camera.md`

### Q631 (expert)
Give the steering angle for a bicycle-model car and how you get it from a path.

Expected answer: angle = atan(L / R), L the wheelbase. From a path: baked
heading change per metre, angle = atan(L x heading change per metre); bake and
smooth the curve.
File: `skills/blender/library/vehicles-action/vehicle-modelling-rigs.md`

### Q632 (expert)
Price a 5 s, 24 fps explosion bake at 128 divisions, no noise, on an L40S at
USD 1.09 an hour.

Expected answer: 161 s per 24 frames is 6.7 s a frame; 120 frames is 805 s,
0.22 h, USD 0.24, plus 20% is USD 0.29, about AED 1.1, rounded up to AED 2.
Pod core count sets the time.
File: `skills/blender/library/vehicles-action/sim-caches-and-cost.md`

### Q633 (expert)
Why does the FFmpeg ramp command output 168 frames from a 360-frame 120 fps
source?

Expected answer: 1 s normal keeps every fifth frame (24), the slow second
keeps all 120 frames at 24 fps (setpts=PTS*5), and the last second keeps 24:
24 + 120 + 24 = 168.
File: `skills/blender/library/vehicles-action/speed-cues-and-camera.md`

### Q634 (expert)
Why is BlastFX study-only, not a use verdict?

Expected answer: The add-on is paid and the repository holds docs and presets;
it cannot be built or installed from it. Take the method, not the product.
File: `skills/blender/library/vehicles-action/repos-vehicles-action.md`

### Q635 (expert)
What breaks if vector blur is used on spinning wheels, and what else disables
the vector pass?

Expected answer: It smears across object edges and fails on fast rotation; use
it for backgrounds only. The vector pass is disabled when render motion blur
is on.
File: `skills/blender/library/vehicles-action/speed-cues-and-camera.md`
