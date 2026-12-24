# Compositor hand-offs: passes, camera match, product into a live scene

Verified: 2026-12-10 (bpy 5.3.1, Cycles on the CPU, run headless).

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead.

Read for: what a 3D render must hand to the compositor and the
grader: the passes to write, a multi-layer EXR, camera numbers that
match a plate, and a product rendered into live footage with its
shadow. The nodes themselves are in compositor-nodes-io.md and
compositor-nodes-alpha-math-filters.md; keying and tracking are in
compositor-keying-masks.md and tracking-and-stabilisation.md.

Fits: what a 3D render must hand to the compositor and the grader: passes, a
multi-layer EXR, camera numbers that match a plate, and a product rendered
into live footage.

Not for: the nodes themselves, which are in the compositor-nodes files.

## Passes on 5.3.1

- View-layer pass switches [S40]: combined, z, vector, position,
  normal, uv, mist, object index, material index, shadow, ambient
  occlusion, emit, environment, diffuse (direct, indirect, colour),
  glossy, transmission and subsurface (each direct, indirect, colour),
  Cryptomatte (object, material, asset) and grease pencil.
- Cycles adds shadow catcher, volume passes (direct, indirect,
  scatter, transmit, majorant), debug sample count and render time,
  and denoising data (`denoising_store_passes`) [S40]. EEVEE has a
  smaller set (volume direct, bloom, transparent) [S40].
- Turning a pass on adds an output socket to the Render Layers node.
  With the passes below on, the node showed: Image, Alpha, Depth,
  Mist, Normal, Object Index, Diffuse Color, Ambient Occlusion, Shadow
  Catcher, CryptoObject00, 01 and 02 [S40]. A pass that is off has no
  socket; link only what exists.
- Cryptomatte makes masks per object, material or asset; it handles
  transparency, motion blur and depth of field in Cycles, and the
  Render Layers node outputs half as many images as the levels set
  [S51]. Use it, not the object index, for hair, glass and anything
  anti-aliased (compositor-keying-masks.md).
- What the compositor uses each for: **depth** for defocus and fog
  (lens-and-finish-effects.md), **mist** for atmosphere, **normal**
  for relighting, **diffuse colour and AO** for a texture or contact
  tweak, **vector** for motion blur, **shadow catcher** for ground
  shadows, **Cryptomatte** for selective grading. [judgment]

## A multi-layer EXR, one part per pass

Results when run (320 x 180, 16-bit, DWAA) [S40]:
- The file was 184,960 bytes, with 11 parts, one per pass: Combined,
  Depth, Mist, Normal, Object Index, Diffuse Color, Ambient Occlusion,
  Shadow Catcher and three CryptoObject parts.
- In 5.3 the multi-layer choice is `image_settings.media_type =
  'MULTI_LAYER_IMAGE'`; `file_format = 'OPEN_EXR_MULTILAYER'` raised
  an enum error, because that format only appears after the media type
  changes [S40].
- The OpenEXR module named in the 5.3 notes was not importable in the
  `bpy` wheel (`ModuleNotFoundError`); the third-party `OpenEXR` package
  from pip listed the parts [S6][S40][S59].
- File Output node in 5.x: `directory`, `file_name` and
  `file_output_items`; the old `file_slots`, `layer_slots` and
  `base_path` are removed [S55]. This pack's scripts did not run the
  node; the render-result route above did.
- Write the EXR for the grader at 16-bit half float with DWAA or ZIP;
  8-bit PNG cannot hold depth or normals (delivery-and-export.md).
  [judgment]

## Camera match

The projection check is in three-d-lighting-camera.md: the camera's
lens, sensor width, shift and resolution are copied from the plate
or its solve, and a known point must project to its pixel within
2 pixels before anything renders [S40][judgment]. Solve and track in
tracking-and-stabilisation.md. A positive `shift_x` moves the picture
left [S40]. If the plate is cropped from a larger frame, copy the
crop as a render border or as sensor shift, never as a scale.

## Script: a product into a live scene

Results when run [S40]: a sphere on a floor that is marked as a
shadow catcher, over a flat plate of (120, 160, 200). The corner
far from the shadow read (120, 160, 200): the plate was untouched. A
pixel in the shadow read (55, 75, 96): the plate darkened to about
46%, so the product casts a believable shadow on the plate. The
render wrote a multi-layer EXR with 11 parts.

```python
import bpy, bmesh, math, os, struct, sys, zlib
out = sys.argv[-1]
os.makedirs(out, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
vl = sc.view_layers[0]
sc.render.engine, sc.cycles.device = 'CYCLES', 'CPU'
sc.cycles.samples, sc.cycles.use_denoising = 24, False
sc.render.resolution_x, sc.render.resolution_y = 320, 180
sc.render.film_transparent = True            # the plate comes later
sc.render.compositor_device = 'CPU'

def write_png(path, w, h, rgb):              # a flat plate, no libraries
    raw = b''.join(b'\x00' + bytes(rgb) * w for _ in range(h))
    def chunk(tag, data):
        c = struct.pack('>I', len(data)) + tag + data
        return c + struct.pack('>I', zlib.crc32(tag + data) & 0xffffffff)
    open(path, 'wb').write(
        b'\x89PNG\r\n\x1a\n'
        + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0))
        + chunk(b'IDAT', zlib.compress(raw)) + chunk(b'IEND', b''))
PLATE = (120, 160, 200)
plate = os.path.join(out, 'plate.png')
write_png(plate, 320, 180, PLATE)

def obj(name, build, loc):
    bm = bmesh.new()
    build(bm)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    ob.location = loc
    sc.collection.objects.link(ob)
    return ob

ball = obj('product', lambda b: bmesh.ops.create_uvsphere(
    b, u_segments=32, v_segments=16, radius=.3), (0, 0, .3))
floor = obj('floor', lambda b: bmesh.ops.create_grid(
    b, x_segments=1, y_segments=1, size=6), (0, 0, 0))
floor.is_shadow_catcher = True               # sees shadows, not itself
sun = bpy.data.lights.new('sun', 'SUN')
sun.energy, sun.angle = 4, math.radians(3)
so = bpy.data.objects.new('sun', sun)
so.rotation_euler = (math.radians(40), 0, math.radians(30))
sc.collection.objects.link(so)
w = bpy.data.worlds.new('w')
w.use_nodes = True
sc.world = w
w.node_tree.nodes['Background'].inputs['Strength'].default_value = .6
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
cam.data.lens = 35
cam.location, cam.rotation_euler = (0, -3, 1), (math.radians(80), 0, 0)
sc.collection.objects.link(cam)
sc.camera = cam
# passes the compositor and the grader will want
vl.use_pass_z = vl.use_pass_normal = vl.use_pass_mist = True
vl.use_pass_diffuse_color = vl.use_pass_ambient_occlusion = True
vl.use_pass_object_index = vl.use_pass_cryptomatte_object = True
vl.cycles.use_pass_shadow_catcher = True     # full indirect shadows
ball.pass_index = 1
# compositor: plate x shadow-catcher pass, product alpha-over
ng = bpy.data.node_groups.new('hand', 'CompositorNodeTree')
ng.interface.new_socket('Image', in_out='OUTPUT',
                        socket_type='NodeSocketColor')
n, l = ng.nodes, ng.links
rl = n.new('CompositorNodeRLayers')
rl.layer = vl.name
img = n.new('CompositorNodeImage')
img.image = bpy.data.images.load(plate)
mix = n.new('ShaderNodeMix')                  # 5.3 name of Mix
mix.data_type, mix.blend_type = 'RGBA', 'MULTIPLY'
mix.inputs['Factor'].default_value = 1
over = n.new('CompositorNodeAlphaOver')
go = n.new('NodeGroupOutput')
l.new(img.outputs['Image'], mix.inputs['A'])
l.new(rl.outputs['Shadow Catcher'], mix.inputs['B'])
l.new(mix.outputs['Result'], over.inputs['Background'])
l.new(rl.outputs['Image'], over.inputs['Foreground'])
l.new(over.outputs['Image'], go.inputs[0])
sc.compositing_node_group = ng               # name removed in 6.0
sc.render.use_compositing = True
sc.view_settings.view_transform = 'Standard'
sc.render.filepath = os.path.join(out, 'comp.png')
bpy.ops.render.render(write_still=True)
im = bpy.data.images.load(sc.render.filepath)
im.colorspace_settings.name = 'Non-Color'
def px(x, y):
    i = (y * 320 + x) * 4
    return tuple(round(im.pixels[i + k] * 255) for k in range(3))
print('plate', PLATE, '| far corner', px(300, 170), '| in shadow',
      px(140, 40))
# the same render as one multi-layer EXR, one part per pass
sc.render.use_compositing = False
sc.render.image_settings.media_type = 'MULTI_LAYER_IMAGE'
fmt = sc.render.image_settings
fmt.color_depth, fmt.exr_codec = '16', 'DWAA'
sc.render.filepath = os.path.join(out, 'passes.exr')
bpy.ops.render.render(write_still=True)
print('EXR bytes', os.path.getsize(sc.render.filepath))
try:
    import OpenEXR       # not inside the bpy wheel: pip install OpenEXR
    parts = [p.name() for p in OpenEXR.File(sc.render.filepath).parts]
    print(len(parts), 'parts:', parts)
except ImportError:
    print('no OpenEXR module: cannot list the passes')
```

How it works [S52][S40]:
- A shadow-catcher object receives shadow rays only and still takes
  part in indirect light with other CG; with the Shadow Catcher pass on,
  all indirect light interactions are captured, and with it off a
  simple approximation is used [S52].
- The film is transparent, so the product renders with alpha and
  the shadow arrives as a separate pass.
- The compositor multiplies the plate by the shadow pass, then
  puts the product over it (Alpha Over). On 5.3.1 the mixing node is
  `ShaderNodeMix`; `CompositorNodeMixRGB` does not exist, because many
  compositor nodes were replaced by shader-node twins in 5.0 [S55][S40].
- A **holdout** object (`is_holdout`) cuts a hole in the render, for
  something in the plate that must pass in front of the product [S52]
  [S40].
- The compositor group is set with `scene.compositing_node_group`, the
  5.x name; `scene.node_tree` does not exist on 5.3.1 [S55][S40].

## Procedure for a product in live footage

1. Match the camera (above). Done when the projection check passes.
2. Match the light: direction and softness from the plate's shadows,
   colour temperature from a grey card or a neutral surface; build the
   key to match, and an environment from the plate if the product is
   glossy. A glossy product reflects the real location, so a wrong
   environment is the commonest tell. [judgment]
3. Place a catcher on the real ground and give it the plate's ground
   height; a catcher at the wrong height floats the product.
4. Render with the passes and a transparent film; keep the EXR.
5. Composite: plate times shadow, product over, then match black
   level, grain, motion blur and lens effects to the plate
   (lens-and-finish-effects.md). Grade both together once (colour-ocio-
   aces.md).
6. Judge beside the plate at 100% and at phone size.

## Failure modes

- **Product floats**: no contact shadow; catcher missing, at the wrong
  height, or the shadow pass not multiplied in.
- **Shadow too black or too light**: change the multiply factor or
  the light's softness; a shadow lit by the sky is blue-tinged and
  never black. [judgment]
- **Halo or dark edge round the product**: alpha treated as straight
  or premultiplied the wrong way; AlphaOver has a Straight Alpha
  switch on 5.3.1 [S40].
- **Plate colour changed**: the render's view transform differs from the
  plate's; use one pipeline (colour-ocio-aces.md).
- **Looks pasted on**: sharpness, grain and noise differ from the
  plate; add grain and lens softness after the composite.
- **EXR has no depth**: the pass was off when the render started.
- **`ModuleNotFoundError: OpenEXR`**: not in the wheel; install the
  package or read the file with another tool.

## Checks the agent can run

- The EXR holds every part the compositor expects (list the parts).
- Far-corner pixels of the composite equal the plate (3 steps).
- Shadow pixel ratio to the plate within the range the brief gives
  [judgment].
- Projection error of a known point at most 2 pixels.
- Whether the product belongs in the scene is `viewer-or-check`.

## Choosing

Deepened 2026-12-14.

- A product into a live plate: render with a shadow catcher and
  passes, match the camera, composite (the procedure above); not a
  flat product layer.
- Passes you may want to adjust: a multi-layer EXR with every
  pass; not a baked beauty only.
- A grade of the whole result: after the composite, once; not on
  each layer, which doubles it.
- Near alternative: FFmpeg `overlay` for a flat logo or bug
  (the ffmpeg pack), when no 3D integration is needed.
