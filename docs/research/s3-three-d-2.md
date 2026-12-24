# S3 round two: the look of the 3D renderer

Since ruled: these were trials. Code draws lettering only (5bd), so no
object or app screen modelled by script here goes into a piece; website
3D uses real models and app screens are the client's own capture.

Unit S2b. The first round (`s3-three-d.md`) proved the engines: a shot is
data, Rapier moves it, Blender (Cycles) and Three.js draw it. Its frames
read as rendered and not yet as designed. This round is about the look.
Nothing here claims that a frame meets any bar; the sections say what the
frames show and what is still cheap in them.

Frames are in `s3-three-d-frames/`: `r2-<shot>-<engine>-<frame>.jpg`
(small), `...-full.jpg` (the full-size ones, 1080 by 1920), and
`r2-<shot>-roundN-...` for earlier looks. The first round's frames
(`full-pack-blender-049.jpg`, `full-coffee-three-097.jpg`, ...) are the
"before".

## What was built

1. **Framing.** `camera.frame`: subjects, fill, fill at the end, safe
   margins; aim and distance solved from the bounds for every frame
   (`src/framing.ts`, `src/camera.ts`).
2. **Sets and light.** `set` (seamless graded sweep; tabletop in paper,
   stone or dark gloss; void with a horizon), `lighting` rigs (softbox,
   darkEdge, highKey, top), strip lights (`sizeY`), roughness and colour
   variation on any material (`src/backdrop.ts`, `src/rigs.ts`, both
   engines).
3. **Panel.** The `panel` model (rounded corners, bevel, picture face,
   glow, glass / plastic / anodised), `camera.focusPull`, two worked
   shots, interface pictures drawn by script (`src/panel.ts`,
   `src/shots2.ts`, `scripts/make-interface.cjs`).
4. **Contact shadow.** Three.js: a planar mirror for glossy floors, a
   screen-space occlusion pass run on every accumulation pass, floor
   bounce in the environment, a tight shadow depth range
   (`engines/three/ao.js`, `mirror.js`, `scene.js`).
5. **Heap.** `pour`: beans leave a narrow source over time; Rapier
   simulates once and both engines draw it (`src/compile.ts`,
   `src/sim-rapier.ts`).
6. **Easing.** A cubic bezier (four numbers) on push, orbit, light sweep
   and focus pull (`src/easing.ts`).
7. **Sequence.** Panel turn, 1080 by 1920, 2 s, Three.js, encoded; hero
   frames in Blender.
8. **Guide and note.** `GUIDE.md` and this file.

## Timings

Machine: 4 cores, no GPU. Blender Cycles, CPU, 128 samples, denoised, one
full-size frame (1080 by 1920) run alone:

- Pack (turning can, seamless set, softbox and strip), frame 49: 299.6 s.
- Panel turn (glass, dark void, moving strip), frame 40: 183.7 s.
- Panel depth (three panels, focus pull), frame 70: 164.7 s.
- Bean heap (700 beans), frame 118: 233.8 s; the Rapier simulation
  before it took about 20 s and is not in that figure.

Sequence, Three.js, 1080 by 1920, 48 accumulation passes (more where the
motion is fast), 60 frames (2 s at 30 frames a second): 1853.7 s in all,
30.9 (29.3 to 33.6) s a frame, simulation 0.2 s, H.264 at CRF 16: 0.68 MB
(`panel-turn.mp4`, not committed). Three.js stills at 540 by 960: 6 to
12 s; the heap, with 700 moving beans and motion blur, 33 to 90 s.

## What the frames show

Each shot was looked at full size at least three times. "Cheap" below
is what I still see in the last frame.

### Pack (turning can), Blender

Before (`full-pack-blender-049.jpg`): the label cut by the frame on both
sides (it read "NORTH S"), a flat dark floor, nothing behind it, one
plain light.

- Round 1 (`r2-pack-round1-blender-049.jpg`): the can framed whole and
  the whole label readable. The label had to be redrawn so that its
  content sits in the middle third of the circumference, and the can
  turned so that the middle faces the camera at the hero frame. The set
  was a graded teal-grey sweep: too close to the green of the label, no
  separation, a flat floor.
- Round 2: a warm sand sweep and a strip light. The strip blew the set
  out to a flat pastel; the can looked washed.
- Round 3 (`...round2...`): exposure down. Better, but a flat mustard
  floor, the kind of colour a stock shot has.
- Round 4 (`r2-pack-blender-049-full.jpg`): a dark umber sweep graded
  to near black at the top, the softbox rig, and a strip light that
  travels across the label. The can's reflection sits in the floor; the
  highlight crosses the label as a streak. At full size the text had
  motion blur from the turn (90 degrees a second); slowing it to 45
  cleared that.

Still cheap: the label is flat print (no foil, no emboss, no paper
grain); the metal rim is plain; the lower floor is a muddy orange-brown;
the can has no wear, no dust and no sign of weight on the floor beyond
the soft shadow and reflection.

### Panel turning under a moving light, Blender and Three.js

- Round 1 (Three.js, `r2-panel-round1-three-060.jpg`): the picture reads;
  the panel floats 0.4 cm above the floor (my placement), no reflection,
  and a horizon band runs through the middle of it.
- Round 2 (Blender): a true reflection; the gap closed. The strip light
  blew the glass to a white wedge over half the interface: nothing could
  be read.
- Round 3 (`r2-panel-blender-040-full.jpg`): the strip dimmed to 0.45 and
  narrowed to 6 cm, the hero frame chosen where the glint crosses the
  right third. The interface reads; the bevel catches a thin line of
  light; the reflection fades down into the floor.
- Three.js (`r2-seq-panel-three-*-full.jpg`): the reflection is a planar
  mirror, blurred with 16 taps turned differently on every pass. The
  glass has no glint: a point light on flat glass is a dot, and
  jittering across the strip turned it into a chain of dots, so direct
  highlights are switched off on flat glass in this engine. The frames
  are clean and the panel reads as a screen, not as glass.

Still cheap: the glint in Blender is a hard-edged cream wedge with no
gradient; the face has no dust or fingerprint; the void is a flat dark
blue band; the reflection has no fall-off with distance; in Three.js the
panel's edge vanishes into the dark between the rim highlights.

### Three panels, focus pulled, Blender and Three.js

- Round 1 (Three.js): panels at eye level, almost black, the group sitting
  in the lower half with the upper half empty; defocused point-light
  highlights became white discs on the near panel.
- Round 2 (Blender): no depth of field to speak of. That led to the fault
  described below.
- Round 3 (`r2-depth-blender-070-full.jpg`): camera raised to 24 cm so the
  panels rise like steps and fill the height; the top rig lowered so the
  near glass is not a milky slab; focus on the middle panel at 2.3 s with
  the near panel clearly soft and the far one a little.

Still cheap: the out-of-focus near panel is a flat dark grey slab; the
upper 40 per cent is an empty dark gradient (kept as room for words,
but empty); the reflections are tidy and dark; the three pictures are
too alike in tone.

### Bean heap, Blender and Three.js

Before (`full-coffee-three-097.jpg`, `coffee-three-109.jpg`): a thin
carpet in a visible grid with a straight row at the hidden wall.

- Round 1 (`r2-heap-round1-three-118.jpg`): a mound, with beans thrown
  far across the floor.
- Round 2 (`r2-heap-round2-blender-118.jpg`): lower drop, rolling
  resistance (angular damping 3, linear 0.5): a compact heap with a few
  strays; Blender and Three.js agree.
- Mid-pour frame: a blurred column from the top of the frame onto the
  mound; the motion blur reads as falling beans.
- Round 3 (`r2-heap-blender-118-full.jpg`): the sand floor changed to a
  muted sage so the dark beans separate from it; the framing widened
  (the heap had been cut at the frame's left edge).

Still cheap: a few strays are still cut by the left edge; the heap sits
low with a large flat empty area above; the beans differ in colour but
not in surface (no chaff, no crack, no dust); the backdrop is a plain
gradient.


## Contact shadow, measured

`scripts/contact-check.ts`: a 6 cm sphere resting on paper under a top
light and a studio environment; the floor's brightness 1.4 cm to either
side of the contact, over its brightness 10 cm away, from the frame.

| | Floor at 1.4 cm over floor at 10 cm |
| --- | --- |
| Blender (path tracing) | 0.246 |
| Three.js, no contact shadow | 0.663 |
| Three.js, contact shadow (radius 2.2 cm, strength 1, 20 samples) | 0.335 |

So the floor loses 75 per cent of its brightness at the contact in
Blender, 34 per cent in Three.js without the pass and 66 per cent with
it. Three.js is closer, not equal: Blender's floor and sphere also
exchange bounced light, which a screen-space pass cannot do (a dim panel
of the floor's colour in the environment stands in for some of it). A
thin lit crescent remains at the very base of the sphere seen at a low
angle. The test `contact shadow in Three.js` asserts that the pass
darkens the contact by at least 15 per cent more than none.

## Fault found in round one

Blender's depth of field was about 100 times too weak. Cycles takes the
focal length in millimetres as thousandths of a Blender unit and ignores
the scene's unit scale (one unit is a centimetre here), so the f-stop
for a lens radius of `a` cm is `lens * 1e-3 / (2 a)`, not `lens / (20 a)`.
Measured on a sharp edge: at f/0.02 the edge spans 3 pixels, at f/0.01
6 pixels, and at the old setting 1. The first round's Blender frames had
almost no depth of field next to Three.js. Corrected in
`engines/blender/camera_lights.py`; a test pulls focus from one panel to
the next in both engines.

## What the render service needs

- Blender through `scripts/install-blender.sh`, as before. A pour needs
  nothing more: Rapier runs in Node and Blender draws its result.
- Chromium for Three.js. SwiftShader is enough; a GPU makes Three.js
  frames several times faster, and Cycles needs one for a final in
  reasonable time (300 s a full-size frame on four cores).
- Liquids wait for a host with a GPU.

## Risks and what is not done

- **Not done: a comparison with leading brands' stills.** I did not open
  any public product pages, so nothing here was laid beside another
  party's work, and none of the frames has a score. The "cheap" lists
  above are my own reading of my own frames.
- **Three.js and glass.** No glint on flat glass (see above). A final of
  a glass or glossy piece should be Blender.
- **Heap.** Strays at the rim are a property of the pour and the bean
  hull (convex, smooth); real beans catch on one another more. The heap
  test asserts height (more than 5 bean thicknesses), no three beans
  within 0.15 cm of a bound, no grid, rest, but it cannot say that the
  heap looks like coffee; the frame does that.
- **Framing** bounds rotating objects by a cylinder about the vertical
  axis, and a pour by a fixed disc about its source (radius 9 cm): it
  does not follow a heap that grows wider.
- **Contact shadow** uses depth only: thin objects and silhouettes can
  show faint haloes; radius is in cm and must be set to the scale of the
  contact.
- **Mirror floor** reflects only what stands above the floor and has one
  blur for the whole floor; a rough floor needs a larger blur but then
  loses contact sharpness.
- **Timing.** A full-size Blender frame is 165 to 300 s on four cores; a
  4 s Blender sequence at that quality would be about 10 hours. Heroes in
  Blender and the sequence in Three.js is the working split.
- **Sets** `void` shows its horizon at the camera's height; a high camera
  shows the wall's seam.

