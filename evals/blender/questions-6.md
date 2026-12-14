# Questions, part 6: selecting an approach

Selection questions (LEDGER 4gx): given a brief, which approach, why it
fits and why the near ones do not. Questions marked (expert) go past a
competent senior.

### Q117
A client wants a render of their own 60-storey tower among an invented skyline
at golden hour. Which building approach for the tower and for the skyline, and
why not the others? (expert)

Expected answer: Hand-model the client's tower from their drawings, because it
is a named landmark and sits near camera; build the skyline from node-group
towers with a seed. A procedural tower does not fit a landmark; OSM footprints
do not fit an invented city; hand-modelling 200 skyline towers is not worth
the cost.
File: `city-buildings-procedural.md`

### Q118
The brief is a film over a real, recognisable district of Dubai. Real map data
or an invented city, and what must be checked first? (expert)

Expected answer: Real map data fits a recognisable district. Check the OSM
licence duties (credit and licence statement), the share of buildings on
default heights, and recent imagery for new towers. An invented city does not
fit because viewers will know the place. If accuracy or licence cannot be met,
say so and send it to the lead.
File: `city-streets-blocks-terrain.md`

### Q119
A 20-second night flythrough shows towers reflecting each other in glass.
Cycles or EEVEE, and why not the other?

Expected answer: Cycles: it traces reflections of neighbouring towers, while
EEVEE's screen-space reflections only see what is in view. EEVEE fits blocking
and far layers, not this hero look.
File: `city-render-cost.md`

### Q120
A city of 300,000 trees and lamp posts must fit a 24 GB card. Instances or
realized, and which fallback order if memory runs out?

Expected answer: Instances, because they share one copy of geometry. Realize
only an object that needs unique geometry. If memory runs out: smaller
textures first, then fewer instances and variants, then the 48 GB card; do not
tune the BVH first.
File: `city-scatter-and-instancing.md`

### Q121
Haze for a 15 s flythrough that will be graded after the render: mist pass or
world volume, and why?

Expected answer: Mist pass in the compositor: cheap, adjustable after render.
A world volume costs far more and suits a hero still where fog or shafts are
the subject.
File: `city-sky-light-atmosphere.md`

### Q122
The brief supplies a live-action plate shot at dusk. Procedural sky or HDRI,
and why not the other? (expert)

Expected answer: An HDRI or a matched sky, because the lighting must match the
plate; a procedural sky fits made-up cities and moving time of day. An HDRI
does not fit a moving sun.
File: `city-sky-light-atmosphere.md`

### Q123
A street-level shot shows 40 people crossing a road. Rigged characters, baked
instanced crowd or nothing moving, and why?

Expected answer: A baked, instanced crowd with random cycle offsets: tens of
people in mid-shot are too many to rig. Rigs fit a handful in close view;
nothing moving does not fit a crossing.
File: `city-traffic-and-crowds.md`

### Q124
Cars on a high-altitude aerial: particles, physics, or curve sampling by scene
time?

Expected answer: Curve sampling by scene time. Physics and particles cost far
more and the lens cannot read the difference at that height.
File: `city-traffic-and-crowds.md`

### Q125
A shot must make a city look full size, not like a model. Which depth of field
and why?

Expected answer: Deep focus on the skyline at f/8 or more with haze for depth.
Shallow focus reads as the miniature effect and fits only separating a
foreground object.
File: `city-flythrough-camera.md`

### Q126
A tower seen from the ground leans back in frame. Tilt the camera or shift,
and why? (expert)

Expected answer: Lens shift: it moves the vanishing points without tilting,
keeping verticals parallel. Tilt fits shots that must look up; it makes
verticals converge.
File: `city-flythrough-camera.md`

### Q127
Distant glass towers: opaque glossy, transmission, or interior cards, and
where does each stop fitting? (expert)

Expected answer: Opaque glossy beyond about 150 m; real transmission with thin
wall under 150 m where interiors show; interior cards between, cheaply.
Transmission beyond 150 m wastes bounces; opaque glass under 150 m shows no
interiors.
File: `city-materials-at-scale.md`

### Q128
A rented-machine estimate rests on 90 s a frame but only an easy frame was
timed. What is wrong and what is the fix? (expert)

Expected answer: The estimate can be low by several times. Time the first, the
worst and the last frame on the target card and use the slowest. Persistent
data on fits a static city; check the memory peak too.
File: `city-render-cost.md`

### Q129
Three add-ons could lay out the invented city: a GPL generator, an unlicensed
paid pack and an abandoned scatter add-on. Which fits and why not the others?
(expert)

Expected answer: The GPL generator may be used (commercial use allowed; the
render is the client's). The unlicensed pack is rejected: nothing may be
copied without a licence. The abandoned add-on is studied for method only.
File: `repos-and-add-ons.md`
