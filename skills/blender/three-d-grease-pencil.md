# Grease pencil: drawn strokes in a 3D scene

Verified: 2026-12-10 (bpy 5.3.1, run headless; EEVEE on a software
rasteriser, Cycles on the CPU).

Read for: hand-drawn style lines, underlines and arrows, a drawn-on
reveal, or a sketch look over a 3D product, made from a script. The
type and layout of the finished film are in
[motion-design](../motion-design/SKILL.md); compositing the result in
three-d-compositor-handoffs.md.

Fits: hand-drawn style lines, underlines and arrows, a drawn-on reveal, or a
sketch look over a 3D product, made from a script.

Not for: the type and layout of the finished film, which are motion-design.

## What Grease Pencil is in 5.3

- Grease Pencil v3: data lives in `bpy.data.grease_pencils`, each with
  layers, each layer with frames, each frame with a **drawing** that
  holds strokes and points [S40]. The manual describes the object
  and its drawing tools [S50].
- A drawing has `add_strokes`, `remove_strokes`, `resize_strokes`,
  `reorder_strokes`, `set_types`, `set_vertex_weights`, `strokes`,
  `curve_offsets`, `attributes` and `tag_positions_changed` [S40].
- A stroke has `points`, `add_points`, `remove_points`, `cyclic`,
  `curve_type`, `start_cap`, `end_cap`, `fill_color`, `fill_opacity`,
  `material_index`, `softness`, `time_start`; a point has `position`,
  `radius`, `opacity` [S40].
- A grease pencil material is made with `bpy.data.materials.
  create_gpencil_data(material)` and then has `grease_pencil.color`,
  `fill_color`, `mix_color`, `gradient`, `texture_scale` and more
  [S40].
- Grease pencil modifiers exist for build, noise, thickness, offset,
  smooth, simplify, subdivide, mirror, array, outline, envelope, tint,
  colour, opacity, time, texture, hook, lattice, armature, shrinkwrap,
  dash and line art [S40].

## Script: a drawn circle that builds on

Results when run, rendered with a transparent film at 200 x 200 [S40]:
- Frame 1: 0 opaque pixels; frame 12: 1,357; frame 30: 2,719, in both
  EEVEE and Cycles. The Build modifier with 24 frames of length draws the
  circle on over the first 24 frames and holds it.
- With the Build modifier at its default settings, the first frame
  rendered nothing at all: 0 opaque pixels, in EEVEE and Cycles. This
  looks like a broken scene; it is the modifier hiding the strokes
  until they are built.
- A noise modifier alone left the strokes visible (2,166 opaque pixels
  at radius 0.02 in an earlier run): it jitters, it does not hide.
- Writing a point's position did not need `tag_positions_changed()`
  to render in this run; call it anyway after editing strokes so
  the data is marked changed [S40][judgment].

```python
import bpy, math, os, sys
out = sys.argv[-1]
os.makedirs(out, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
gp = bpy.data.grease_pencils.new('doodle')          # Grease Pencil v3
ob = bpy.data.objects.new('doodle', gp)
sc.collection.objects.link(ob)
drawing = gp.layers.new('Lines').frames.new(1).drawing
drawing.add_strokes([8])                            # one stroke, 8 points
stroke = drawing.strokes[0]
for i, p in enumerate(stroke.points):               # a circle in XZ
    a = i / 8 * 2 * math.pi
    p.position, p.radius, p.opacity = (math.cos(a), 0, math.sin(a)), .03, 1
stroke.cyclic = True
drawing.tag_positions_changed()
ink = bpy.data.materials.new('ink')
bpy.data.materials.create_gpencil_data(ink)
ink.grease_pencil.color = (.9, .1, .2, 1)
gp.materials.append(ink)
build = ob.modifiers.new('Build', 'GREASE_PENCIL_BUILD')
build.mode, build.time_mode = 'SEQUENTIAL', 'FRAMES'
build.length, build.start_delay = 24, 0             # draws on over 24 frames
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
cam.location, cam.rotation_euler = (0, -4, 0), (math.radians(90), 0, 0)
sc.collection.objects.link(cam)
sc.camera = cam
sc.render.resolution_x = sc.render.resolution_y = 200
sc.render.film_transparent = True
sc.render.use_compositing = False

def opaque_pixels(engine, frame):
    sc.render.engine = engine
    sc.frame_set(frame)
    sc.render.filepath = os.path.join(out, f'gp_{engine}_{frame}.png')
    bpy.ops.render.render(write_still=True)
    px = bpy.data.images.load(sc.render.filepath).pixels
    return sum(1 for i in range(3, len(px), 4) if px[i] > .01)

sc.eevee.taa_render_samples = 4
for engine in ('BLENDER_EEVEE', 'CYCLES'):
    print(engine, 'frame 1 / 12 / 30 opaque px:',
          [opaque_pixels(engine, f) for f in (1, 12, 30)])
```

## Build modifier

The Build modifier has modes SEQUENTIAL, CONCURRENT and ADDITIVE, and
time modes DRAWSPEED, FRAMES and PERCENTAGE; it has `length`,
`start_delay`, `speed_factor`, `percentage_factor`, `frame_start`,
`transition` and `concurrent_time_alignment` [S40]. The manual
describes Sequential (strokes one after another), Concurrent
(together) and Additive (shared strokes assumed) [S54].

- A drawn-on underline: FRAMES time mode with `length` set to the
  frames you want (12 frames at 30 fps is under half a second).
  [judgment]
- Reveal by percentage: PERCENTAGE mode and keyframe
  `percentage_factor` from 0 to 1 for an eased draw.
- Reverse a draw-on (a wipe off): keyframe the percentage down.

## When to use it

- Annotations over a product (an arrow to a feature, a circled
  claim): grease pencil drawn from points in world space, parented to
  the product so it moves with it. [judgment]
- Brand scribbles and hand-drawn accents: author the stroke shapes in
  a vector tool, then write the points from a script, so the shape is
  the brand's, not a guess.
- **Not for brand type or the logo**: a re-drawn logo is an altered
  logo; import the artwork as curves or as an image plate
  instead (arabic-and-uae.md for Arabic lettering).
- A claim, price or legal line drawn as strokes still needs the same
  review as text: the compliance checks apply to the picture
  (see [compliance](../compliance/SKILL.md)).

## Engines

- Strokes rendered in both EEVEE and Cycles on 5.3.1, with equal pixel
  counts at the three frames above [S40].
- EEVEE in this container needed software graphics libraries (see
  headless-troubleshooting.md): a first EEVEE frame took 4.5 s and
  later frames 1 s here; those times are the software rasteriser's,
  not a card's [S40].
- Line art (the `LINEART` modifier) creates strokes from a mesh's
  outline; it needs a source object or collection; test it before
  promising a look [S40][unverified].

## Failure modes

- **Empty render**: Build modifier at default, or the camera not
  facing the stroke plane (the circle above lies in the X-Z plane, so
  the camera looks along Y).
- **Strokes too thin to see**: radius in metres; 0.03 is 3 cm, and a
  stroke at 0.001 disappears at 200 pixels. Scale the radius to the
  frame.
- **Fill missing**: fill colour and opacity are on the stroke and the
  material; both must be set.
- **Wrong colour**: the material's `grease_pencil.color` is in linear
  values; convert from the sRGB sheet (three-d-materials.md).
- **Flicker between frames**: a noise modifier changes by frame; fix
  its seed or lower its factor.

## Checks the agent can run

- Count opaque pixels at three frames, as above; zero on a frame that
  should show strokes is a fail.
- The drawn shape against the brief's sketch: `viewer-or-check`.

## Choosing

Deepened 2026-12-14.

- Annotations over a product, parented so they move with it:
  Grease Pencil strokes written from points; not a flat overlay
  added in the edit.
- Brand scribbles: shapes authored in a vector tool and written
  as points; not freehand guesses at the brand's shape.
- Brand type or the logo: curves or an image plate; never
  strokes drawn to look like it.
- A hand-drawn 2D character: the characters library
  (library/characters/character-grease-pencil-2d.md).
