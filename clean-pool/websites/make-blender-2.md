# Blender for websites (2): movement, clear ground, GLB, times

Read `make-blender.md` first (setup, model, light). Arguments of
`studio.py`: model, output, width, height, samples, then `still`, `move`
or `loop`, the number of frames, and `alpha` for a clear ground. The
ground's colour is the `surface((0.52, 0.40, 0.27), 0.7)` line: set the
client's (linear RGB), and the world colour near it.

```sh
S="$BL -b --factory-startup -P studio.py --"
$BL -b --factory-startup -P product.py -- $PWD/label.png $PWD/jar.glb
$S $PWD/jar.glb $PWD/hero.png 640 800 96
$S $PWD/jar.glb $PWD/mv 360 450 32 move 24
$S $PWD/jar.glb $PWD/lp 270 338 32 loop 12 alpha
```

Save as `studio.py`:
```python
# blender -b --factory-startup -P studio.py -- model.glb out [w h samples
#   mode frames]     mode: still | move | loop ; add "alpha" after frames
import bpy, math, sys, mathutils
a = sys.argv[sys.argv.index("--") + 1:]
model, out = a[0], a[1]
W, H, S = (int(x) for x in a[2:5]) if len(a) > 4 else (640, 800, 96)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=model)
parts = [o for o in sc.objects if o.type == "MESH"]
pts = [o.matrix_world @ mathutils.Vector(c) for o in parts
       for c in o.bound_box]
lo = mathutils.Vector([min(p[i] for p in pts) for i in range(3)])
hi = mathutils.Vector([max(p[i] for p in pts) for i in range(3)])
mid = (lo + hi) / 2
roots = [o for o in sc.objects if o.parent is None]   # what turns
# frame by the height, or by the width if the product is wider than the slot
tall = max(hi.z - lo.z, max(hi.x - lo.x, hi.y - lo.y) * H / W * 0.8)
def surface(color, rough):
    m = bpy.data.materials.new("s"); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    return m
# a sweep: floor curving into the wall, so there is no horizon line
r = tall * 1.2
prof = [(-8*tall, 0)] + [(tall*1.5 + r*math.sin(t), r*(1-math.cos(t)))
        for t in [i*math.pi/48 for i in range(25)]] + [(tall*1.5+r, 8*tall)]
V = [(x, y, z + lo.z) for y, z in prof for x in (-8*tall, 8*tall)]
F = [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(len(prof) - 1)]
me = bpy.data.meshes.new("sweep"); me.from_pydata(V, [], F)
me.shade_smooth(); me.materials.append(surface((0.52, 0.40, 0.27), 0.7))
sc.collection.objects.link(bpy.data.objects.new("sweep", me))
def aim(o, target):
    o.rotation_euler = (target - o.location).to_track_quat("-Z","Y").to_euler()
def light(name, pos, size_x, size_y, watts, color):
    d = bpy.data.lights.new(name, "AREA")
    d.shape, d.size, d.size_y = "ELLIPSE", size_x*tall, size_y*tall
    d.energy, d.color = watts * (tall/0.19)**2, color
    o = bpy.data.objects.new(name, d); sc.collection.objects.link(o)
    o.location = mid + mathutils.Vector(pos) * tall; aim(o, mid)
    return o
light("key", (-2.2, -1.2, 1.8), 1.6, 1.6, 5.0, (1.0, 0.93, 0.84))
light("strip", (1.5, 0.5, 0.4), 0.25, 2.4, 2.2, (1.0, 0.97, 0.92))
light("fill", (1.2, -2.5, 0.5), 2.0, 2.0, 0.6, (0.88, 0.92, 1.0))
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.8, 0.75, 0.68, 1)
bg.inputs["Strength"].default_value = 0.25
cam = bpy.data.cameras.new("c"); cam.lens = 100; cam.sensor_fit = "VERTICAL"
cam.sensor_height = 36
c = bpy.data.objects.new("cam", cam); sc.collection.objects.link(c)
dist = tall / 0.62 * cam.lens / cam.sensor_height
flat = hi.z - lo.z < max(hi.x - lo.x, hi.y - lo.y)
base = 28 if flat else 9        # look down on flat things, level on tall
el = math.radians(base)
c.location = mid + mathutils.Vector((0, -math.cos(el), math.sin(el))) * dist
aim(c, mid); sc.camera = c
cam.dof.use_dof = True; cam.dof.focus_distance = dist - (hi.y - lo.y) / 2
cam.dof.aperture_fstop = 5.6
sc.render.engine = "CYCLES"; sc.cycles.samples = S
sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.02
sc.cycles.use_denoising = True; sc.cycles.seed = 1
sc.view_settings.view_transform = "AgX"
sc.view_settings.look = "AgX - Medium High Contrast"
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.render.image_settings.file_format = "PNG"
mode = a[5] if len(a) > 5 else "still"
N = int(a[6]) if len(a) > 6 else 1
if "alpha" in a[7:]:
    # transparent ground: keep only the product and its contact shadow
    bpy.data.objects["sweep"].hide_render = True
    bpy.ops.mesh.primitive_plane_add(size=tall*6, location=(0, 0, lo.z))
    bpy.context.object.is_shadow_catcher = True
    sc.render.film_transparent = True
    sc.render.image_settings.color_mode = "RGBA"
turn = bpy.data.objects.new("turn", None); sc.collection.objects.link(turn)
for o in roots:
    o.parent = turn
def place(t):
    """t runs 0..1 through the shot: camera and product for that moment."""
    if mode == "move":          # scroll: start high and close, settle back
        e = t*t*(3 - 2*t)       # smoothstep: eases in and out
        elev, d, ang = base + 9 - 9*e, 0.85 + 0.15*e, -32 + 32*e
    else:                       # loop: a small sway that closes on itself
        elev, d, ang = base, 1.0, 14 * math.sin(2*math.pi*t)
    el = math.radians(elev)
    c.location = mid + mathutils.Vector(
        (0, -math.cos(el), math.sin(el))) * dist * d
    aim(c, mid); turn.rotation_euler.z = math.radians(ang)
    cam.dof.focus_distance = dist * d - (hi.y - lo.y) / 2
sc.render.use_persistent_data = True
if mode == "still":
    sc.render.filepath = out
    bpy.ops.render.render(write_still=True)
else:
    for f in range(N):
        place(f / N if mode == "loop" else f / max(N - 1, 1))
        sc.render.filepath = f"{out}/f{f:04d}.png"
        bpy.ops.render.render(write_still=True)
```

## 7. Camera moves timed to scroll

- One move, one direction, one idea: start a little high and turned, settle
  level and square. Ease both ends (`smoothstep`); no bounce.
- The page maps scroll 0..1 to the frame number (`how-to-build.md` H2), so
  time is the visitor's. 24 frames made a short move; 48 to 72 for a long
  one.
- EVERY frame must show the whole product and its name. Make a contact
  sheet and look: the first try here cut the base and half the name.
```sh
ffmpeg -i mv/f%04d.png -vf "select='not(mod(n\,3))',scale=240:-2,tile=8x1" \
  -frames:v 1 sheet.png
```
- Scrubbing was run in headless Chromium at 1440 and 390 wide, down and
  back up. Video: `how-to-move.md` M12 (0, 0.47, 0.95 s, then 0 again).
  Frames on a canvas: the script below (frames 0, 12, 23, then 0 again;
  reduced motion held 23). 24 frames of 360 x 450 as WebP are 86 KB, the
  MP4 with a key each 6 frames 26 KB: take the video unless a browser of
  yours seeks badly.
```sh
for f in mv/f*.png; do ffmpeg -i $f -c:v libwebp -quality 82 ${f%png}webp
done
```
Inside H2's `.track` and `.stage`, a `<canvas width="360" height="450"
role="img" aria-label="...">`, styled `max-width:100%;max-height:100svh`:
```js
const track = document.querySelector('.track');
const cv = document.querySelector('canvas'), g = cv.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let asked = false;
const frames = Array.from({length: 24}, (_, i) => {
  const im = new Image();
  im.onload = ask;
  im.onerror = () => console.error('frame missing', im.src);
  im.src = `mv/f${String(i).padStart(4, '0')}.webp`;
  return im;
});
function draw() {
  asked = false;
  const r = track.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  const f = frames[still ? 23 : Math.round(p * 23)];
  if (f.naturalWidth) g.drawImage(f, 0, 0, cv.width, cv.height);
}
function ask() { if (!asked) { asked = true; requestAnimationFrame(draw); } }
addEventListener('scroll', ask, {passive: true});
addEventListener('resize', ask);
```
```sh
ffmpeg -framerate 24 -i mv/f%04d.png -c:v libx264 -preset slow -crf 23 \
  -g 1 -pix_fmt yuv420p -movflags +faststart move.mp4
```
- First frame as `poster`; under reduced motion show the last frame still.

## 8. Loops

`loop` sways 14 degrees each way on a sine, frame N being frame 0 again, so
there is no jump. Render frames 0 to N-1 only. Play `muted loop
playsinline`. A full turn shows a plain back: only for a model whose back
is real.

## 9. Film with a clear ground

`alpha` hides the sweep, keeps the contact shadow on an unseen floor and
writes RGBA PNG. Encode:
```sh
ffmpeg -framerate 12 -i lp/f%04d.png -c:v libvpx-vp9 -pix_fmt yuva420p \
  -b:v 0 -crf 32 -auto-alt-ref 0 loop.webm
```
12 frames of 270 x 338 gave 8 KB and lay cleanly on a dark green ground.
Seen on a dark green ground: the glossy base reads paler than in the
still, since the floor it mirrored is hidden. Compare before using it.

## 10. Live in three: GLB and a baked shadow

- `product.py` and `clean.py` write GLB, +Y up. The jar: 146 KB plain,
  26 KB with Draco mesh compression and a WebP label. Draco needs about
  250 KB of decoder files (before server compression), so it pays only for
  models of several hundred KB or more.
- Keep a web model under 100,000 triangles (`clean.py`'s cap; the jar is
  4,140) and textures at 2048 px at most.
- Name objects plainly; keep one material per surface.

Soft floor shadow, baked once (no live shadow to pay for):
Save as `bake.py`:
```python
# blender -b --factory-startup -P bake.py -- model.glb shadow.png
# bakes the soft contact shadow under a product for the live 3D page
import bpy, sys, mathutils
model, out = sys.argv[sys.argv.index("--") + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=model)
pts = [o.matrix_world @ mathutils.Vector(c) for o in sc.objects
       if o.type == "MESH" for c in o.bound_box]
low = min(p.z for p in pts)
wide = 8 * max(max(abs(p.x), abs(p.y)) for p in pts)
bpy.ops.mesh.primitive_plane_add(size=wide, location=(0, 0, low - 0.0002))
floor = bpy.context.object
img = bpy.data.images.new("shadow", 512, 512)
m = bpy.data.materials.new("b"); m.use_nodes = True
node = m.node_tree.nodes.new("ShaderNodeTexImage"); node.image = img
m.node_tree.nodes.active = node; floor.data.materials.append(m)
w = bpy.data.worlds.new("w"); sc.world = w
w.light_settings.distance = wide / 6      # how far the darkening reaches
sc.render.engine = "CYCLES"; sc.cycles.samples = 128
bpy.ops.object.select_all(action="DESELECT"); floor.select_set(True)
bpy.context.view_layer.objects.active = floor
bpy.ops.object.bake(type="AO", margin=4)
# make the rim of the square pure white, or its edge shows on the page
px = list(img.pixels); rim = min(px[4*256], px[4*512*256])
px = [1.0 if i % 4 == 3 else min(1.0, v / (rim * 0.99))
      for i, v in enumerate(px)]
img.pixels = px
img.filepath_raw = out; img.file_format = "PNG"; img.save()
print("PLANE_SIZE", wide, "PLANE_HEIGHT", low)
```
```sh
$BL -b --factory-startup -P bake.py -- $PWD/jar.glb $PWD/shadow.png
```
It prints `PLANE_SIZE` (metres): the page lays a square of that side under
the model and multiplies it over the ground. The part of the page that
matters (three 0.187.0, drawn only on a change):
```js
r.toneMapping = THREE.AgXToneMapping; r.toneMappingExposure = 1.15;
scene.background = new THREE.Color('#cbb89d');   // the client's ground
scene.environment = new THREE.PMREMGenerator(r)
  .fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.7;
const key = new THREE.DirectionalLight('#fff0dd', 2);
key.position.set(-2, 2, 1); scene.add(key);
const cam = new THREE.PerspectiveCamera(20, innerWidth/innerHeight, .01, 10);
cam.position.set(0, .19, .78); cam.lookAt(0, .095, 0);
scene.add((await new GLTFLoader().loadAsync('jar.glb')).scene);
const tex = await new THREE.TextureLoader().loadAsync('shadow.png');
tex.colorSpace = THREE.SRGBColorSpace;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE),
  new THREE.MeshBasicMaterial({map: tex, toneMapped: false,
  blending: THREE.MultiplyBlending, premultipliedAlpha: true,
  transparent: true}));
floor.rotation.x = -Math.PI / 2; floor.position.y = -.0002;
scene.add(floor);
```
The camera above suits a 190 mm thing: for height h metres use position
(0, h, 4.1h) and look at (0, h/2, 0).
Seen in a headless browser at 640 x 800: the dark bottle read as a
product photograph. See-through honey did NOT: three showed it flat and
pinkish. No see-through liquid in live 3D until the recipe is right: use
a film or stills.
One hairline remained at the label's edge at 3x. Keep a still of the same view for no-WebGL.

## 11. Render settings and times

Measured on 4 CPU cores, no graphics card:

| Job | Size | Samples | Time |
|---|---|---|---|
| Hero still | 640 x 800 | 96 | 55 s |
| 24-frame move | 360 x 450 | 32 | 155 s (6.5 s a frame) |
| 12-frame clear loop | 270 x 338 | 32 | 40 s |

- Draft at 16 to 32 samples; final still 128 to 256. Denoise always.
- Time grows with the pixels: time one frame first.
- 1080p or 720p at most, never 4K (B22). Wide and tall are two renders
  with their own framing, never one crop.
- Render long jobs as numbered PNG frames: a stop loses one frame only.

## 12. Before you hand over

- A model built from their photo passed the photo test (part 3).
- Sheet of every move looked at; still looked at at full size.
- Product matches their photo: shape, colours, label text, proportions.
- Cheap list (`make-blender.md`, 6) passed, and held beside a case.
- Poster and reduced-motion still made; files named for their slot.
