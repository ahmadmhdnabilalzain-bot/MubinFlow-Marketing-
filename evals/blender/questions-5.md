# Questions, part 5: cities, light, cost, tools

Technical questions on the city and environment files and the open
repository register. Questions marked (expert) go past a competent
senior. No practical task is set (LEDGER 4gs).

### Q98
How are towers and roads dropped onto terrain in geometry nodes? (expert)

Expected answer: With the Raycast node from above, which returns the hit
position and distance on the target geometry, or Sample Nearest Surface for a
snap.
File: `city-streets-blocks-terrain.md`

### Q99
What silently cuts off a far skyline, and what is the fix?

Expected answer: Clip End defaults to 1,000 m on 5.3.1, so objects beyond it
are not directly visible. Set it past the farthest tower, for example 10,000 m
for a 5 km view.
File: `city-flythrough-camera.md`

### Q100
How does a headless job get a per-frame level of detail by camera distance in
geometry nodes? (expert)

Expected answer: Active Camera into Object Info for its location, the distance
to each point, a Compare, then the result as Instance Index with Pick Instance
on instances made with Geometry to Instance. Without the wrapping there are no
instances to pick from.
File: `city-buildings-procedural.md`

### Q101
Why does shallow depth of field make a city look like a model, and what is the
rule?

Expected answer: It reads as the miniature effect. For a real-scale aerial
keep focus on the skyline at f/8 or more and let haze give depth; use shallow
depth only to separate a foreground object.
File: `city-flythrough-camera.md`

### Q102
What does lens shift do for towers seen from the ground? (expert)

Expected answer: It moves the vanishing points without tilting the camera, so
shifting the frame up keeps verticals parallel and avoids a tower leaning
back.
File: `city-flythrough-camera.md`

### Q103
What are 5.3.1's motion blur defaults, and what do moving instances need?

Expected answer: Motion blur is off with a shutter of 0.5. Moving instances
need their id attribute, which Instance on Points keeps from the points, to
blur correctly.
File: `city-flythrough-camera.md`

### Q104
How do cars move on a lane curve without physics, and how do they loop?
(expert)

Expected answer: Points on a mesh line with an index-based offset plus frame
times a speed, wrapped to 0 to 1 with the Math node's Wrap, sampled with
Sample Curve in Factor mode, then Set Position and Instance on Points aligned
to the tangent. Tested: 100 m in 25 frames at 0.01 per frame on a 400 m line.
File: `city-traffic-and-crowds.md`

### Q105
Why does the factor-based traffic speed differ between a long avenue and a
short street? (expert)

Expected answer: The factor is a fraction of the curve's length, so the same
factor speed is a different real speed. Use Length mode, or derive the factor
rate from the speed in m/s over the curve length.
File: `city-traffic-and-crowds.md`

### Q106
How is a crowd made cheaply in Blender for a street shot?

Expected answer: Baked walk-cycle variants instanced from a collection, with
Pick Instance index set to the frame plus a random offset modulo the cycle
length, moved along paths; not a rig per person.
File: `city-traffic-and-crowds.md`

### Q107
Which simulations are too costly at city scale, and what replaces them?

Expected answer: Fluid for sea, fountains and rain (use an Ocean modifier
surface and streak textures); rigid bodies for many cars or debris (keyframed
instances); cloth for many flags (a baked looped wave); smoke (a baked cache
or sprite cards).
File: `city-traffic-and-crowds.md`

### Q108
What does the Cycles Texture Cache do, and how are the files made from the
command line? (expert)

Expected answer: It stores images as tiled, mipmapped .tx files so only the
tiles and resolutions needed load, cutting memory and start time at a small
speed cost. Generate them with blender scene.blend --command maketx.
File: `city-materials-at-scale.md`

### Q109
What is the first remedy for a GPU out-of-memory error in a city render?

Expected answer: Smaller textures: each step from 8K to 4K to 2K to 1K cuts
pixels by four times. Then instance counts, then a larger card.
File: `city-render-cost.md`

### Q110
What does Thin Wall do in the Principled BSDF, and where is it used in a city?
(expert)

Expected answer: It switches the surface to a slab of zero thickness for thin
structures such as window sheets, so a pane is not treated as a closed
refracting volume.
File: `city-materials-at-scale.md`

### Q111
What does Object Info Random give a material, and where does it not work?

Expected answer: A number from 0 to 1 unique to each object instance, for tint
variation. It works only for material shading, not for light or world nodes.
The Attribute node's Instancer type reads geometry nodes instance attributes.
File: `city-materials-at-scale.md`

### Q112
Cost a 15 s city flythrough at 30 fps on the L40S when a frame takes 90 s.

Expected answer: 450 frames times 90 s is 11.25 hours at USD 1.09, USD 12.26;
plus 20 per cent is USD 14.72, which is AED 55 at 3.6725 rounded up. The
seconds per frame is an assumption until three test frames are timed on the
card.
File: `city-render-cost.md`

### Q113
Why are the seconds per frame in the flythrough costing not a measurement?
(expert)

Expected answer: No GPU was rented in the unit. The only measurement was a
five-by-five tower block at 640 by 360 and 24 samples, 2.7 s on four CPU
cores, which proves the method but does not estimate a city.
File: `city-render-cost.md`

### Q114
Which licence verdicts apply to BlenderGIS, Blosm and OpenScatter? (expert)

Expected answer: BlenderGIS GPL-3.0: use. Blosm: no LICENSE file, free base
and paid Pro, Google 3D import under Google terms: study only, reject the
Google import. OpenScatter GPL-3.0, no longer in development: study only.
File: `repos-and-add-ons.md`

### Q115
An add-on is GPL-3.0. May it run in a client job, and who owns the render?
(expert)

Expected answer: Yes, use is allowed commercially; the render is the client's
work, and the add-on's own code keeps its licence. Do not vendor or change it
without the compliance owner, since distributing changes may oblige release.
File: `repos-and-add-ons.md`

### Q116
Why does a Cycles frame at the 4,096-sample default cost far more than a film
needs?

Expected answer: Samples are a ceiling; a film uses 256 with a noise threshold
near 0.02 and the denoiser. Three frames at the film settings are judged at
100 per cent before samples are set.
File: `city-render-cost.md`
