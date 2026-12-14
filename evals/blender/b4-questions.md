# B4 questions: product, motion design and the daily line

Technical questions with keys, answered from the B4 files (4gs: no
hands-on task). Core questions first, then expert.

### B4-Q1 (core)
Why does a seamless turntable render frames 1 to N and never frame N+1, and
where are the two keys placed?

Expected answer: Frame N+1 equals frame 1, so rendering it repeats a frame and
the loop hitches. The keys sit at frame 1 (0 degrees) and frame N+1 (the full
turn); only 1 to N are rendered.
File: `b4-product-films.md`

### B4-Q2 (core)
Which interpolation must a turntable key use and what goes wrong with the
default?

Expected answer: Linear. The default Bezier eases at the keys and slows the
turn at the seam. In 5.x the curves are read from the action channelbag, not
action.fcurves.
File: `b4-product-films.md`

### B4-Q3 (core)
For a glossy product, do you turn the product or orbit the camera, and why?

Expected answer: Turn the product under fixed lights so highlights slide
across it as on a physical turntable; orbit the camera for matte products or a
deliberate camera move, when highlights should stay fixed.
File: `b4-product-films.md`

### B4-Q4 (core)
What decides how soft a studio shadow is, and what is the default key size?

Expected answer: The apparent size of the source relative to the subject: big
and close is soft, small and far is hard. Default key: an area light at least
as large as the product height, about 45 degrees to the side and slightly
above.
File: `b4-product-films.md`

### B4-Q5 (core)
How do you keep a light panel out of the frame yet still lighting and
reflecting?

Expected answer: Turn off the light object camera visibility (visible_camera
False) and test a reflection frame.
File: `b4-product-films.md`

### B4-Q6 (core)
What determines the explode order in a good exploded view?

Expected answer: What covers what: outer shells leave first and return last,
screws come out before anything, parented parts move together, and the anchor
part stays. Pushing all parts radially sends inner parts through outer ones.
File: `b4-product-films.md`

### B4-Q7 (core)
What is the voxel size of a fluid domain and how is resolution counted?

Expected answer: Resolution Divisions apply to the longest side of the domain
bounding box; voxel size is that side divided by the divisions. A 1 m cube at
64 needs 128 for a 2 m cube to match.
File: `b4-liquids-and-sims.md`

### B4-Q8 (core)
Which liquid method for a pour and which for a big splash?

Expected answer: APIC for a pour into a vessel (energetic but stable, keeps
vortices); FLIP for a big splash (splashy, many particles in the air).
File: `b4-liquids-and-sims.md`

### B4-Q9 (core)
Which cache formats and precisions does the fluid domain offer?

Expected answer: Uni cache or OpenVDB (one vdb per frame); OpenVDB compression
Zip, Blosc or None; precision Full 32-bit, Half 16-bit, Mini 8-bit where
possible.
File: `b4-liquids-and-sims.md`

### B4-Q10 (core)
Which processor runs a Mantaflow bake and how does that choose the machine?

Expected answer: The processor, not the graphics card; choose the machine by
core count, bake, stop it, then render on a card machine.
File: `b4-liquids-and-sims.md`

### B4-Q11 (core)
How do you loop a noise animation?

Expected answer: Walk a circle through noise space: sample a 4D noise at
position plus a radius times (cos a, sin a) with a equal to 2 pi times frame
over N; the path closes so the noise repeats.
File: `b4-abstract-loops.md`

### B4-Q12 (core)
When do you use a swing rather than a spin for a logo?

Expected answer: A flat mark disappears edge-on when it spins, so brand marks
swing (about 45 degrees each way); gems and coins can spin.
File: `b4-logo-and-type-3d.md`

### B4-Q13 (core)
What may and may not be generated for a product film?

Expected answer: Never the product, label, colour or logo; they are built,
photographed or composited. Generated material suits skies, rooms,
backgrounds, mood plates, custom patterns and secondary props.
File: `b4-generated-hybrid.md`

### B4-Q14 (core)
Why record the licence of a generated texture or depth model?

Expected answer: Models carry their own licences; the job note records model,
version, licence and disclosure as the generation and compliance packs
require.
File: `b4-generated-hybrid.md`

### B4-Q15 (core)
What is the licence rule for repositories in this pack?

Expected answer: Use where the licence allows commercial use; otherwise study
the method and copy no code; nothing is vendored. The render is the client's
whatever the add-on licence.
File: `repos-b4.md`

### B4-Q16 (expert)
Explain the CFL number in the fluid domain and what to adjust when you change
it.

Expected answer: CFL is the maximum velocity per cell per step in grid cells.
Higher gives fewer steps and faster bakes but less accurate fast flow; lower
gives more steps, longer bakes and better fast collisions. When lowering it
raise the maximum timesteps; when raising it adjust the minimum timesteps.
File: `b4-liquids-and-sims.md`

### B4-Q17 (expert)
The liquid appears to lose volume. Which settings do you change and in which
direction?

Expected answer: Increase the particle radius (liquid seems to disappear); a
thicker narrow band can help create volume but costs time, so keep it thin
otherwise. If too much liquid is produced, lower the radius.
File: `b4-liquids-and-sims.md`

### B4-Q18 (expert)
What does the FLIP ratio do and what value suits large volumes?

Expected answer: Only for FLIP: how much FLIP velocity updates particles. 1.0
is fully FLIP, chaotic and preferred for large volumes; smaller values give
subtler splashes for small scale.
File: `b4-liquids-and-sims.md`

### B4-Q19 (expert)
Which mesh settings erase small drops and which sharpen outlines, and what
concavity combination must be avoided?

Expected answer: High positive smoothing rounds the mesh and can stop small
drops meshing; high negative smoothing sharpens and makes outlines ragged. A
lower concavity bound above the upper bound gives distorted non-manifold
meshes.
File: `b4-liquids-and-sims.md`

### B4-Q20 (expert)
Why do Replay caches fail in a headless job and what do you use?

Expected answer: Replay needs Play Every Frame sync and bakes as the
simulation plays; a headless job uses the All type with the bake operator, or
Modular to redo the mesh without re-solving.
File: `b4-liquids-and-sims.md`

### B4-Q21 (expert)
What does the soft body Error Limit control and what is its starting value?

Expected answer: It rules overall solution quality and collision checking by
adaptive step sizing. Start at half the average edge length; lower it if
jitter or exaggerated response appears. Raise Step Size Min if fast colliders
are missed.
File: `b4-liquids-and-sims.md`

### B4-Q22 (expert)
What value of edge Pull is stable and what do the reference values mean?

Expected answer: 0.5 is latex, 0.9 a sweater, 0.999 starched cloth or leather;
near 0.999 the solver becomes unstable, so lower it.
File: `b4-liquids-and-sims.md`

### B4-Q23 (expert)
How do you cut fireflies in a glass product scene without raising samples, and
what is the cost?

Expected answer: Clamp indirect light and set Filter Glossy to about 1.0. Both
trade accuracy for noise: clamping dims other bright reflections, and filter
glossy blurs glossy reflections after rough bounces.
File: `b4-product-films.md`

### B4-Q24 (expert)
Why is a sharp highlight seen through a rough glossy surface noisy, and what
is the fix?

Expected answer: It is practically a caustic, which path tracing finds with
difficulty; raising the roughness makes the highlight bigger and softer so it
is easier to find.
File: `b4-product-films.md`

### B4-Q25 (expert)
Prove a loop seam in a pipeline with FFmpeg and say what a pass is.

Expected answer: Render frame N+1 as a check only and compare it with frame 1
using the ssim filter; All 1.000 is pixel identical, above 0.999 with a fixed
seed is a pass.
File: `b4-abstract-loops.md`

### B4-Q26 (expert)
Why compute audio features outside Blender instead of baking sound to curves?

Expected answer: The bake-sound operator is a graph-editor operator needing a
window context; a headless job keys arrays computed beforehand (for example
with librosa, as audiomorph does) one value per frame.
File: `b4-abstract-loops.md`

### B4-Q27 (expert)
A kinetic grid breaks its loop at the edge after you change the delay. What
happened?

Expected answer: The phase delay (distance times a factor) added a non-integer
count of periods at the grid edge, so the field is no longer periodic over N.
Recompute so delay spans whole periods, then re-run the seam check.
File: `b4-abstract-loops.md`

### B4-Q28 (expert)
How do you gate a 3D logo mesh for fidelity?

Expected answer: Render an orthographic front view, matte it and compare with
the vector raster: intersection over union at or above 99%, plus a palette
check that pixels are on the brand colours. No score, no sign-off.
File: `b4-logo-and-type-3d.md`

### B4-Q29 (expert)
Why can an alpha clip lose its alpha when composited, and what is the fix?

Expected answer: The stock VP9 decoder can drop the alpha channel; decode with
libvpx-vp9 when compositing, and use ProRes 4444 as the safe master.
File: `b4-logo-and-type-3d.md`

### B4-Q30 (expert)
Why use 2.5D parallax only a small camera move and what produces holes?

Expected answer: Moving past about 3 to 5% of the image width exposes areas
behind foreground objects that the still does not hold, and steep depth edges
stretch textures. Split layers with alpha and paint or generate the hidden
background to extend the move.
File: `b4-generated-hybrid.md`

### B4-Q31 (expert)
A generated clip slides in the composite. What is the cause and the fix?

Expected answer: Generated clips drift in length and speed; conform it first
with FFmpeg (-r and setpts), fix its duration in the job note and match the
render frame rate to the plate.
File: `b4-generated-hybrid.md`

### B4-Q32 (expert)
Why is FLIP Fluids not used and which solver is the default?

Expected answer: The add-on is sold, and the brief forbids purchases; its
method is studied only. Blender's built-in Mantaflow liquid is the default; a
free add-on earns a place only after a test bake shows a gain.
File: `repos-b4.md`

### B4-Q33 (expert)
Linework-3d has no licence file. What does that mean for use?

Expected answer: All rights are reserved; study the method (fidelity, palette
and seam gates, swing versus spin) and copy no code.
File: `repos-b4.md`

### B4-Q34 (expert)
Price a 240-frame Cycles turntable at 12 s a frame on an L40S at USD 1.09 an
hour, with the margin.

Expected answer: 240 x 12 = 2,880 s = 0.8 h; USD 0.87; plus 20% USD 1.05; at
3.6725 about AED 3.9, so AED 4.
File: `b4-product-films.md`
