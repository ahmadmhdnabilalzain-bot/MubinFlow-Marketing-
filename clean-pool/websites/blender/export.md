# Blender: GLB and a baked shadow, live in three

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
One hairline remained at the label's edge at 3x. Keep a still of the same view
for no-WebGL.
