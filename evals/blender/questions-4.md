# Questions, part 4: cities and environments

Technical questions on the city and environment files and the open
repository register. Questions marked (expert) go past a competent
senior. No practical task is set (LEDGER 4gs).

### Q78
Why instance buildings and trees in a city scene, and what did measurement
show on 5.3.1?

Expected answer: An instance stores one copy of the geometry plus a transform.
10,000 copies of a 1,280-face sphere as instances added 2 MB of process
memory; realized they were 12.8 million faces and added 858 MB.
File: `city-scatter-and-instancing.md`

### Q79
How many levels of nested instancing render, and what is done about deeper
trees?

Expected answer: Eight levels are supported for rendering and viewing. Deeper
trees must be realized at the end of the node tree.
File: `city-scatter-and-instancing.md`

### Q80
Why does a Set Position noise placed after Instance on Points move every copy
the same way?

Expected answer: Most nodes process each unique geometry once, not once per
instance, so the result is identical for every instance until the instances
are realized. Per-copy variation comes from instance attributes read in a
shader.
File: `city-scatter-and-instancing.md`

### Q81
On 5.3.1, how do you set a geometry nodes modifier's Seed input from a script,
and what fails?

Expected answer: Set modifier.properties.inputs[identifier]['value'].
Assigning modifier[identifier] raises 'id properties not supported for this
type'.
File: `city-buildings-procedural.md`

### Q82
Why is a tower's window grid built from world position and not object
coordinates?

Expected answer: A unit cube scaled by 200 in height stretches its own texture
200 times. World position keeps the 2.6 m by 3.6 m cells square on a tower of
any height, as long as the walls are axis aligned.
File: `city-buildings-procedural.md`

### Q83
Why does a night shader that sets only the emission colour render black?

Expected answer: The Principled BSDF Emission Strength is zero by default, so
no light is emitted until the strength is raised.
File: `city-buildings-procedural.md`

### Q84
How do you keep one random choice from reshuffling the others when the seed
changes?

Expected answer: Read the one seed plus a different offset per choice (the
script adds 1, 2, 3 for width, depth and height), so each choice has its own
stream.
File: `city-buildings-procedural.md`

### Q85
How do you stop a skyline having a flat top when heights are random?

Expected answer: Raise a 0 to 1 random value to a power near 2.2 and map it to
the height range, so most towers stay mid-rise and a few climb.
File: `city-buildings-procedural.md`

### Q86
What does a point's stable id give you in Distribute Points on Faces?

Expected answer: Points keep a consistent id when the mesh deforms or the
density changes, and Random Value and Instance on Points read it, so a tower
keeps its height when a neighbour is added.
File: `city-buildings-procedural.md`

### Q87
Which Sky Texture model is used for a daylight city, and which are legacy?

Expected answer: Multiple Scattering, the most accurate, accounting for
multiple bounces. Single Scattering, Preetham and Hosek/Wilkie are legacy and
may be removed.
File: `city-sky-light-atmosphere.md`

### Q88
Why is a daylight city washed out with the Multiple Scattering sky, and what
is the fix?

Expected answer: Single and Multiple Scattering skies are very bright by
default. Lower the scene Exposure under Colour Management; the script uses
minus 3 for day.
File: `city-sky-light-atmosphere.md`

### Q89
What do Air and Aerosols equal 1 mean in the Sky Texture, and what does
Altitude do?

Expected answer: A value of 1 corresponds roughly to urban city air and urban
aerosols; 0 is none. Altitude is the camera's height above sea level and
should match the camera for an aerial.
File: `city-sky-light-atmosphere.md`

### Q90
Why does a Cycles fog look flat with default volume bounces?

Expected answer: Volume bounces read 0 on 5.3.1, so a fog renders with single
scattering only. Raise to 1 or 2 for a fog that glows around lamps, at a cost
in time.
File: `city-sky-light-atmosphere.md`

### Q91
What is the licence of Poly Haven assets and what must the job note still
hold?

Expected answer: All CC0: any purpose, commercial included. No credit is
asked, but the job note records each file name.
File: `city-sky-light-atmosphere.md`

### Q92
What does the Cycles light tree not account for, and what is the practical
rule for emissive windows?

Expected answer: Custom falloff, ray visibility and complex texture-driven
shader setups, which can raise noise. Keep emission a flat colour times a mask
and put textures in the Base Color.
File: `city-sky-light-atmosphere.md`

### Q93
What did the light tree measurement on 5.3.1 show with 400 point lights?
(expert)

Expected answer: At 16 samples the error against a 512-sample reference was
0.0421 with the tree and 0.0542 without; at 64 samples the render took 22.4 s
against 19.9 s. About a tenth more time per sample for about a fifth less
error.
File: `city-sky-light-atmosphere.md`

### Q94
When is haze done with the mist pass and when with a world volume? (expert)

Expected answer: The mist pass for a flythrough and anything graded after the
render: cheap and adjustable but not physically scattered. A world volume only
for a hero still where fog or light shafts are the subject.
File: `city-sky-light-atmosphere.md`

### Q95
What do OpenStreetMap height, min_height and building:levels mean, and which
wins for a generator? (expert)

Expected answer: height is ground to the top of the structure; min_height is
ground to the bottom of a floating part; building:levels is storeys. The rule:
height, else levels times storey height, else a district default from the
seed.
File: `city-streets-blocks-terrain.md`

### Q96
What does the Open Database Licence require of a film built on OpenStreetMap
data?

Expected answer: Credit OpenStreetMap and its contributors and state the
licence; a database built on the data may be shared only under the same
licence. A rendered film is not the database, but credit goes in its notes.
File: `city-streets-blocks-terrain.md`

### Q97
Why not pull a city's worth of buildings from the public Overpass servers?
(expert)

Expected answer: The free public instances are for small projects and can
overload; use a regional extract filtered by a tool, or your own server.
File: `city-streets-blocks-terrain.md`
