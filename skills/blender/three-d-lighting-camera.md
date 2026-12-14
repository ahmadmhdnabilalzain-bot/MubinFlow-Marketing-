# Lighting and camera: product, interior, studio

Verified: 2026-12-10 (bpy 5.3.1, Cycles on the CPU, run headless).

Read for: lighting a product on a studio ground, lighting an
interior through a window, choosing a lens and depth of field, and
matching a camera to a plate. Shapes: three-d-modelling.md. Surfaces:
three-d-materials.md. Cost: render-engines-and-cost.md.

## Light types and their settings on 5.3.1

- Types: POINT, SUN, SPOT, AREA [S40]. Area shapes are SQUARE,
  RECTANGLE, DISK, ELLIPSE; the word RECT is rejected [S40].
- Every light has `energy`, `color`, `use_temperature` and
  `temperature`, `use_shadow`, `shadow_soft_size`, `exposure`,
  `normalize`, and per-ray factors (`diffuse_factor`,
  `specular_factor`, `transmission_factor`, `volume_factor`) [S40].
  A sun has `angle`; a spot has `spot_size` and `spot_blend`; an area
  light has `size`, `size_y` and `spread` [S40].
- Cycles light settings hold `max_bounces`, `is_portal` and
  `is_caustics_light` [S40]. Object ray visibility flags are
  `visible_camera`, `visible_diffuse`, `visible_glossy`,
  `visible_transmission`, `visible_volume_scatter`, `visible_shadow`,
  `visible_raycast` [S40]. To hide a softbox from the camera yet keep
  it in reflections, clear `visible_camera` only. [judgment]
- A point or area light is in watts, a sun in watts per square
  metre; the manual lists typical sun strengths: clear sky 1,000,
  cloudy 500, overcast 200, moonlight 0.001, and tells you to
  compensate with the film exposure rather than expect equal
  results [S44]. For a studio, start the key at 25 W and read the
  histogram; do not copy real-world watts. [judgment]

## Studio product light

1. **Ground**: a large pale card (0.8 reflectance) under the product,
   so the contact shadow and the bounce fill the underside.
2. **Key**: a large soft source (a 0.6 m area light) to one side and
   above, 3 to 4 times the product width away. The size of the
   source against the product sets how soft the reflection edge is;
   a bigger source gives a wider, softer highlight. [judgment]
3. **Rim**: a narrow strip (0.05 x 0.4 m) behind and to the other
   side, to draw the edge of glass and gloss. Glossy products are
   lit by their reflections, so place cards to be reflected.
   [judgment]
4. **Fill**: the ground card and a dim world; a flat fill kills
   shape.
5. **Exposure**: the white label must stay below clipping; read
   the clipped percentage as below. Done when under 1% of pixels
   exceed 0.98 and the darkest shadow still holds detail.

The script below builds a studio and an interior and measures the
frame. Results when run: studio mean luminance 0.48, 0.21% of
pixels clipped; interior mean 0.49, 2.86% clipped (the window)
[S40]. The interior clipping is the window and is expected; if the
window were exposed to avoid clipping, the room would go dark, which
is why a real film adds a grade or a graduated filter in the
compositor (colour-ocio-aces.md).

```python
import bpy, bmesh, math, os, sys
out = sys.argv[-1]
os.makedirs(out, exist_ok=True)

def fresh(w, h, samples=16):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine, sc.cycles.device = 'CYCLES', 'CPU'
    sc.cycles.samples, sc.cycles.use_denoising = samples, True
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.use_compositing = False
    sc.view_settings.view_transform = 'AgX'
    return sc

def box(sc, name, size, loc, rgb):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    ob.scale, ob.location = size, loc
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.node_tree.nodes['Principled BSDF'].inputs[0].default_value = rgb + (1,)
    me.materials.append(m)
    sc.collection.objects.link(ob)
    return ob

def aim(ob, target, up='UP_Y'):
    c = ob.constraints.new('TRACK_TO')
    c.target, c.track_axis, c.up_axis = target, 'TRACK_NEGATIVE_Z', up

def area(sc, name, loc, sx, sy, watts, target):
    d = bpy.data.lights.new(name, 'AREA')
    d.shape, d.size, d.size_y, d.energy = 'RECTANGLE', sx, sy, watts
    ob = bpy.data.objects.new(name, d)
    ob.location = loc
    sc.collection.objects.link(ob)
    aim(ob, target)

def stats(path):
    """mean, % clipped, and lit-side / shadow-side ratio of the centre."""
    img = bpy.data.images.load(path)
    img.colorspace_settings.name = 'Non-Color'
    p, (w, h) = img.pixels[:], img.size
    def lum(x, y):
        i = (y * w + x) * 4
        return .2126 * p[i] + .7152 * p[i + 1] + .0722 * p[i + 2]
    allv = [lum(x, y) for y in range(h) for x in range(w)]
    cx, cy, r = w // 2, h // 2, h // 8
    def side(x0, x1):
        v = [lum(x, y) for y in range(cy - r, cy + r)
             for x in range(x0, x1)]
        return sum(v) / len(v)
    mean = sum(allv) / len(allv)
    clip = 100 * sum(v > .98 for v in allv) / len(allv)
    return round(mean, 3), round(clip, 2), round(
        side(cx - r, cx) / side(cx, cx + r), 2)

# 1. studio: softbox key left, strip rim right, white card ground
sc = fresh(320, 320)
box(sc, 'ground', (4, 4, .02), (0, 0, -.01), (.8, .8, .8))
ball = box(sc, 'ball', (1, 1, 1), (0, 0, .1), (.6, .6, .6))
bm = bmesh.new()
bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=.1)
bm.to_mesh(ball.data)
bm.free()
for p in ball.data.polygons:
    p.use_smooth = True
tgt = bpy.data.objects.new('t', None)
tgt.location = (0, 0, .1)
sc.collection.objects.link(tgt)
area(sc, 'key', (-.6, -.5, .5), .6, .6, 25, tgt)       # softbox, left
area(sc, 'rim', (.5, .3, .25), .05, .4, 30, tgt)        # strip, right
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c'))
cam.data.lens, cam.location = 85, (0, -1.4, .25)
sc.collection.objects.link(cam)
sc.camera = cam
aim(cam, tgt)
sc.render.filepath = os.path.join(out, 'studio.png')
bpy.ops.render.render(write_still=True)
print('studio  mean, clipped %, left/right:',
      stats(sc.render.filepath))

# 2. interior: window in the front wall, sky world, sun through the gap
sc = fresh(320, 180)
W = (.85, .8, .75)
for n, s, l in (('floor', (5, 4, .1), (0, 0, -.05)),
                ('ceil', (5, 4, .1), (0, 0, 2.85)),
                ('wl', (.1, 4, 2.8), (-2.55, 0, 1.4)),
                ('wr', (.1, 4, 2.8), (2.55, 0, 1.4)),
                ('wb', (5, .1, 2.8), (0, 2.05, 1.4)),
                ('fl', (1.5, .1, 2.8), (-1.75, -2.05, 1.4)),
                ('fr', (1.5, .1, 2.8), (1.75, -2.05, 1.4)),
                ('ft', (2, .1, .8), (0, -2.05, 2.4)),
                ('fb', (2, .1, 1), (0, -2.05, .5))):
    box(sc, n, s, l, W)
w = bpy.data.worlds.new('w')
w.use_nodes = True
sc.world = w
nt = w.node_tree
sky = nt.nodes.new('ShaderNodeTexSky')
sky.sky_type, sky.sun_elevation = 'MULTIPLE_SCATTERING', math.radians(35)
nt.links.new(sky.outputs['Color'], nt.nodes['Background'].inputs['Color'])
sun = bpy.data.lights.new('sun', 'SUN')
sun.energy, sun.angle = 4, math.radians(1.5)       # strength in W/m2
so = bpy.data.objects.new('sun', sun)
so.rotation_euler = (math.radians(55), 0, math.radians(20))
sc.collection.objects.link(so)
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c'))
cam.data.lens, cam.location = 18, (0, 1.8, 1.2)
cam.rotation_euler = (math.radians(90), 0, math.radians(180))
sc.collection.objects.link(cam)
sc.camera = cam
sc.render.filepath = os.path.join(out, 'interior.png')
bpy.ops.render.render(write_still=True)
print('interior mean, clipped %, left/right:', stats(sc.render.filepath))
```

## Interior

- Build the room as thick boxes (the walls have thickness, so no
  light leaks at corners [S25]). Leave the window as a real gap.
- World: the Sky Texture node. Its types on 5.3.1 are
  SINGLE_SCATTERING, MULTIPLE_SCATTERING, PREETHAM, HOSEK_WILKIE;
  its properties include `sun_elevation`, `sun_rotation`, `altitude`,
  `air_density`, `ozone_density`, `sun_disc` and `sun_size` [S40].
  There is no dust density in this version [S40]. Link its colour
  into the Background node.
- Sun: add a sun light for a hard window beam; a 1.5 degree angle
  gives soft-edged shadows [S40][judgment].
- Cycles light portals: on an area light, `cycles.is_portal` marks
  it as a portal over the window [S40]; a portal is a sampling aid
  that helps the world light find the opening and cuts noise; it adds
  no light. Place it in the window opening. [unverified]
- Heavy noise in an interior: raise samples last; first add the
  portal, shrink bright small lights, clamp indirect light
  (render-engines-and-cost.md).
- Interior exposure: expose for the room and let the window clip; keep
  a window plate in the compositor when the view outside must show
  (three-d-compositor-handoffs.md).

## Camera, lens and depth of field

Result when run: a full-frame sensor width of 36 mm gave horizontal
fields of view of 73.7 degrees at 24 mm, 54.4 at 35 mm, 39.6 at 50,
23.9 at 85 and 15.2 at 135 [S40]. The manual says a longer lens
narrows the view and magnifies [S45].

- Product hero 85 to 135 mm (compression, little distortion); a
  lifestyle context 35 to 50 mm; an interior 16 to 24 mm with the
  camera level so verticals stay vertical. [judgment]
- Depth of field is on the camera: `dof.use_dof`, `focus_object` or
  `focus_distance`, `aperture_fstop`, `aperture_blades`,
  `aperture_rotation`, `aperture_ratio` [S40]. The default f-stop is
  2.8 [S40]; a product hero wants f/5.6 to f/11 so the whole label is
  sharp. Focus on an object, not a typed distance, so a moved camera
  keeps focus. [judgment]
- The sensor: width 36 mm and height 24 mm by default, sensor fit AUTO,
  HORIZONTAL or VERTICAL [S40]. Set fit to HORIZONTAL so the lens
  number means one thing whatever the aspect ratio.
- Clip start and end: keep the near clip at 0.01 m or more on a
  product at arm's length; a very small near clip with a far clip at
  1,000 m costs depth precision. [judgment]

### Camera match to a plate

Result when run (shift 0.02, lens 28 mm, a point 0.5 m right of
the view axis, 3.985 m deep): projected to pixel 1109 of 1920, and the
by-hand formula gave the same pixel [S40]. A positive `shift_x` moves
the picture's contents to the left; the formula is x = 0.5 minus
shift plus lens times X over depth times sensor width [S40].

```python
import bpy, math, bmesh
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
cd = bpy.data.cameras.new('cam')
cd.sensor_fit, cd.sensor_width = 'HORIZONTAL', 36    # full-frame width
for mm in (24, 35, 50, 85, 135):
    cd.lens = mm
    print(mm, 'mm -> horizontal FOV', round(math.degrees(cd.angle_x), 1))
# camera match: copy the plate camera's numbers, then check by projection
cd.lens, cd.shift_x = 28, 0.02
cam = bpy.data.objects.new('cam', cd)
sc.collection.objects.link(cam)
sc.camera = cam
cam.location, cam.rotation_euler = (0, -4, 1.5), (math.radians(85), 0, 0)
bpy.context.view_layer.update()
p = Vector((.5, 0, 1.5))                  # a known point in the scene
ndc = world_to_camera_view(sc, cam, p)    # x, y in 0..1, z = depth in m
print('pixel', round(ndc.x * 1920), round(ndc.y * 1080),
      'depth', round(ndc.z, 3))
# by hand: x = .5 - shift_x + lens * X / (depth * sensor_width)
by_hand = .5 - cd.shift_x + cd.lens * .5 / (ndc.z * cd.sensor_width)
print('by hand x', round(by_hand * 1920))
assert abs(by_hand - ndc.x) < 1e-3
# depth of field: focus on an object, f-stop sets the blur
cd.dof.use_dof, cd.dof.aperture_fstop = True, 4
focus = bpy.data.objects.new('focus', None)
focus.location = (0, 0, 1.5)
sc.collection.objects.link(focus)
cd.dof.focus_object = focus
print('focus distance m', round((cam.location - focus.location).length, 2),
      'f-stop', cd.dof.aperture_fstop, 'blades', cd.dof.aperture_blades)
```

- Copy lens, sensor width, shift and resolution from the plate's
  metadata or a solved camera (tracking-and-stabilisation.md); the
  check above proves the numbers agree before a render is paid for.
- If the plate's sensor size is unknown, the lens number alone does
  not fix the field of view; read the field of view from the solve.

## Failure modes

- **Light too bright and flat**: key and fill from the same
  direction at similar strength; separate them.
- **No highlights on gloss**: nothing to reflect; add the strip and
  cards.
- **Shadow floating**: no contact shadow; the object does not touch
  the ground, or the ground is hidden; raise soft shadow size only
  after fixing contact.
- **Bokeh looks like a polygon**: `aperture_blades` is set; use 0 for
  a round aperture unless a brand look needs blades.
- **Verticals lean in an interior**: the camera is tilted; use shift
  for the vertical offset, not rotation.
- **Plate and render do not line up**: a sensor fit or shift
  mismatch; run the projection check.

## Checks the agent can run

- Mean luminance and clipped percentage as in the script.
- Field of view of the camera against the plate's.
- Projected pixel of a known point against its measured position in
  the plate, within 2 pixels.
- Whether the light feels natural is `viewer-or-check`.

## Choosing

Deepened 2026-12-14.

- A product hero: 85 to 135 mm, f/5.6 to f/11, a large soft key,
  a strip rim; not a wide lens, which distorts and shows the room.
- An interior: 16 to 24 mm with the camera level; not a tilted
  wide shot, which leans the verticals.
- A window that must not clip: expose for the room and grade the
  window in the compositor; not an exposure that darkens the room.
- A camera that must match a plate: copy lens, sensor and shift,
  then check by projecting a known point (the section above);
  not by eye.
- Near alternative: an HDRI for a quick, soft studio look when the
  reflections need not be designed.
