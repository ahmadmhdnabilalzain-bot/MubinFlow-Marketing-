# Destruction: fracture, rigid bodies, constraints, debris

Verified: 2026-12-14 (read in full; Blender 5.3.1 manual pages S605 to
S608 re-read; defaults and a stack run on bpy 5.3.1; extension list
from the Blender Extensions API re-read; S619, re-read the same day, is a
Houdini guide: pre-fracture, glue
constraints, the object crumbles when force overcomes the glue; a method
source, not a Blender setting).

Read for: breaking walls, glass, cars, props or towers, and keeping the
simulation stable and affordable. Smoke and fire from the same event
are in fire-smoke-explosions.md; caches and cost in sim-caches-and-cost.md.

## Choosing

Kind of brief: what fits, what does not, and why. Say in the job note
why the chosen approach fits this brief and why its near alternatives
do not (LEDGER 4gx).

- Art-directed break at a chosen moment: pre-fracture with glue fits;
  free collapse does not (cannot hit the beat).
- Earthquake or long fall: free collapse with tuned glue fits;
  hand-keyed pieces do not.
- Glass: radial fracture with thin convex shards fits; Voronoi blocks
  do not.
- Car crumple: a crumpled shape key plus broken-off parts fits; rigid
  bodies alone do not deform.
- Whole city: simulate the hero area only; a full simulation does not
  fit any budget.

## Map

When something must break, read from "Method". For settings, read
from "Rigid body settings that decide the look". For glue and
constraints, read from "Constraints". For unstable results, read from
"When it goes wrong". For tools, read from "Tools".

## Method

Pre-fracture, glue, release. Studios break a model into pieces first,
hold the pieces with glue constraints, and let a force overcome the
glue, which gives full control of piece shape and where it breaks
[S619]. Blender follows the same method with its own tools.
1. Fracture the clean mesh into pieces (Cell Fracture, geometry nodes,
   or a hand cut). Piece size sets the scale of the event: a wall
   cracking into 30 to 80 pieces reads as heavy; 500 small pieces
   read as a crumbling or a toy. [judgment]
2. Set each piece as an active rigid body; the unbroken ground and
   fixed structure as passive.
3. Connect neighbours with breakable Fixed constraints (glue).
4. Drive the break: an impact from a moving body, or animate the
   constraint's enabled flag or threshold on the frame you want.
5. Bake, then add secondary: dust, small debris, sparks.
- Starting point: art-directed break. Animate the hit object (Animated on),
  and only the broken part is physical. Depart when: a natural
  collapse is wanted (an earthquake, a long fall); then let gravity
  decide and tune glue strength.
- Trap: simulating the whole city. Simulate the hero piece plus 20 m
  around it; everything else is static or a fake (a texture swap, a
  crossfade to a rubble mesh at the dust peak). [judgment]

## Rigid body settings that decide the look

Defaults read in bpy 5.3.1 (re-read 2026-12-14): substeps per frame
10, solver iterations 10, speed 1.0, split impulse off; per body mass
1.0 kg, friction 0.5, bounciness 0, margin 0.04 m, convex hull shape,
linear damping 0.04, angular damping 0.1, deactivation off [S620][S40].
- Active bodies are simulated; passive stay static; both can follow
  the animation system when Animated is on. The simulation overrides
  position and rotation but does not change the object's own
  transform [S605].
- Rigid bodies never deform. A car crumple needs another method (below).
- Collision shape: convex hull for fractured pieces (default); box or
  sphere for simple blocks; mesh only for static ground. A mesh shape
  has no thickness, so fast or small bodies pass through it [S606].
- Mass: set it from volume x density, not by eye. Blender has a Calculate
  Mass operator (`rigidbody.mass_calculate`) [S620]. The Concrete
  preset gives 2,320 kg for a 1 m cube (run
  2026-12-14 on 5.3.1 [S40]). Typical densities in
  kg per cubic metre: concrete about 2,400, brick 1,900, glass 2,500,
  oak 700, steel 7,850. [judgment]
- Friction 0.6 to 0.9 for concrete and brick on themselves; 0.2 to 0.4
  for glass; bounciness 0 to 0.1 for rubble (bouncy rubble reads as
  plastic). [judgment]
- Substeps and iterations: raise substeps first for tunnelling, then
  solver iterations for stacking and strong constraints; more than
  about 1,000 substeps means another fix is needed [S606].
- Bodies under 20 cm are unstable; scale the whole scene up or merge
  tiny pieces into their neighbours [S606].
- Split Impulse limits the extra speed built up in collisions and makes
  results nicer, but lowers stability in stacks [S607]. Starting point off;
  turn on only for popping pieces.
- Sleeping: `use_deactivation` and `use_start_deactivated` put still
  pieces to sleep, which saves time on large piles [S620].
- Scale: apply scale on every body unless scale is animated [S606].

## Constraints

- A constraint lives on an empty or on one of its two bodies; its
  anchors are fixed at the start frame in each body's local space
  [S608]. Use Object, Rigid Body, Connect to make many at once.
- Breakable plus a threshold is the glue: the impulse needed to break
  [S608]. Houdini's guide says a threshold that is too high keeps the
  model together under impact, too low makes it fall apart alone: tune
  until it stands by itself and breaks on the hit [S619]. Starting point:
  start at a value that stands under gravity, then raise by 2x steps
  until the impact frame breaks 30 to 60 per cent of links. [judgment]
- Disable Collisions lets joined bodies pass through each other; use it
  inside a glued group to avoid pop at frame 1 [S608].
- Enabling a constraint mid-simulation between far-apart bodies throws
  energy and can fling them out of frame [S606]. Never enable late.
- Override Iterations makes a single constraint stronger [S608].
- Motor and hinge constraints are for doors, wheels, drawbridges;
  animate their target velocity or limits [S606].
- Trap: constraints made before Apply Scale or before the pieces
  are placed. Fracture, apply, then connect.

## Special cases

- Glass: thin sheets, convex hull with a margin of 1 to 2 mm, a
  radial pattern around the hit (seeds densest near the impact point,
  sparse at the edges), friction 0.3, shards given a small outward
  velocity. Render with Cycles thin-wall glass [S610]. [judgment]
- A car crash: the body does not deform; use a pre-modelled crumpled
  copy as a shape key keyed over 3 to 5 frames at impact, plus
  rigid doors, bonnet and glass broken off as fractured parts. Wheels
  as separate bodies with hinge constraints. [judgment]
- A tower falling: slow it down. Big things fall slowly, so run the
  rigid body world at speed 0.4 to 0.6 or retime the render [S607]
  [judgment]. Add a long rolling dust cloud (gas simulation with a low
  buoyancy and high density, see fire-smoke-explosions.md).
- Hand-off: ease from an animated object to physics by turning
  Animated off on the impact frame [S606].

## When it goes wrong

- Pieces jitter or explode at frame 1: bodies overlap at start (fix the
  fracture with a margin) or a constraint was created between objects
  that are not at their start pose [S608].
- Pieces pass through the floor: fast and thin; raise substeps, use a
  thicker floor, or a convex hull for the floor [S606].
- A pile will not settle: friction too low or too many tiny pieces.
- Heavy pieces float: mass or scale wrong, or the world speed is below
  1. Check units before changing gravity.
- The cache is gone: the file was not saved; the cache lived in
  memory [S607].

## Tools

- Cell Fracture: official extension, GPL-3.0-or-later, 0.2.1, Blender
  4.2 and later, "Fractured Object Creation" [S614]. Read from its
  source on 2026-12-14 [S19008]: the operator is
  `object.add_fracture_cell_objects`; Source Limit runs 0 to 5000
  (default 100, 0 is unlimited), Source is own or child vertices or
  particles or an annotation pencil (default own particles), Noise 0
  to 1, Mass 0.001 to 1000 (default 1.0) by Volume or Uniform, and
  Remove Original is on by default. The add-on was not run here:
  its code is third-party and was read, not executed.
- H-Style RBD Nodes: geometry-nodes fracture, constraints and a Bullet
  solver baked on the node, GPL-3.0-or-later, extension 1.0.2 for 5.2
  and later [S614][S624]. Not run here. [unverified]
- Structura: connects rigid bodies on their contact points by
  expanding meshes to find overlaps, GPL-3.0, last push November 2024
  [S625].
- Visual limits: shows constraint limits in the viewport, GPL-3.0 [S614].
- Smashing: no licence file in its repository; rejected [S630].
- Ragdoll Kitten: rigid body ragdolls on armatures, GPL-3.0 [S632].
  (Characters belong to another unit.)

## FFmpeg finish

Render Cycles stills to an image sequence; slow the impact by frame
density, then ramp (speed-cues-and-camera.md). Link:
[FFmpeg assembly](../../../motion-design/tool-ffmpeg-assembly.md).

## Quality gate

Pass when: scale applied and mass from density; start frame without
pop; baked and saved; the break frame is on the planned beat; pieces
leave frame or settle within the shot; dust or sparks cover the first
frames of the break (the cut hides the glue).
