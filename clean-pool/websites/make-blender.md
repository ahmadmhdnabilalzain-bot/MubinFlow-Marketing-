# Blender for websites (1): when, setup, model, light

For a seat that has never used Blender. Part 2 (`make-blender-2.md`):
movement, loops, clear ground, GLB, baked shadow, render times. Read
`rules.md`, `blacklist.md` and `how-to-build.md` first. Every script here
was run on Blender 5.3.1 with no screen and no graphics card, on 24
December, and its pictures were looked at.

## 1. When Blender is right

| Need | Use | Cases to hold it against |
|---|---|---|
| Perfect light or gloss | stills or film made before | kombu 13-18 |
| The visitor turns or opens a thing | clean model, live | m2-clinic 11-16 |
| One object carries the story | film or stills on scroll | oryzo 19-24 |
| A live model needs a soft floor shadow | bake it once (part 2) | m2-clinic |

Not for: people, hands, food on a table, a real place or job (film or the
picture models, B17, B18); air, water, smoke (B14); a policy or form page.

Never model a thing out of cubes and balls and call it their product
(B16). The model is the client's own file, a scan, a generated model
checked against their photos, or a turned shape traced from their photo
and measured (section 4). Code here sets light, lens and movement round a
real thing; it does not invent one (B14).

Save each code block under the file name given just above it, all in one
folder. Case names point to `cases/`; hold your picture beside them.

## 2. Running it with no screen

Get it only from the official site, and check the sum:
```sh
B=https://download.blender.org/release/Blender5.3
curl -sfO $B/blender-5.3.1-linux-x64.tar.xz
curl -sfO $B/blender-5.3.1.sha256
grep linux-x64 blender-5.3.1.sha256 | sha256sum -c
tar -xJf blender-5.3.1-linux-x64.tar.xz
BL=$PWD/blender-5.3.1-linux-x64/blender
$BL -b --factory-startup -P script.py -- your arguments
```
- Always `-b` (no window) and `--factory-startup` (no one's settings).
  Your own arguments come after `--`.
- Use the Cycles engine on the CPU. EEVEE and the graphics compositor die
  with exit 134 where there is no graphics library.
- A failed script may still exit 0: search the log for `Error` and
  `Traceback`, and check that the output file exists. Open the picture.
- `use_nodes` deprecation warnings are harmless on 5.3.1.
- Give full paths for outputs: a relative path may land somewhere else.
- On a rented machine: our set-up is `engines/gpu-studio/setup.sh`. Not
  run for this guide. Renting spends money: ask the lead first, with the
  cost, and end the machine after.

## 3. From the client's photos to a model: what is honest

| Their thing | What works | What to ask by name |
|---|---|---|
| Bottle, jar, round tin | turn a traced outline (4) | photo, mm, label file |
| Box, carton, sign | flat faces with their art | print file, mm |
| Machine or part | their CAD file (STL, OBJ) | the maker's file |
| Shaped by hand | a phone scan they make | the scan as GLB |
| Cloth, food, plants, people | do not model it | film, pictures |

Blender does not turn photos into a model by itself. Turning photos into a
model needs a scanning app or a model maker that was not tried here; say
so to the client rather than promise it. From one photo, the back is a
guess: never show a side you have not seen.

A supplied file is cleaned before anything else (`clean.py`): real size in
millimetres, standing on the floor, centred, doubled points joined,
faces turned outward, triangles capped. Tested on a copy moved 3 m, scaled
37 times and saved as OBJ: it came back 74.8 x 74.4 x 190 mm. That OBJ had
LOST the label picture. Prefer GLB; after cleaning, render and compare
with the photo. Faceted curves: `obj.data.shade_smooth()` and
`obj.data.set_sharp_from_angle(angle=0.7)`.

Save as `clean.py`:
```python
# blender -b --factory-startup -P clean.py -- in.(glb|obj|fbx|stl) out.glb
#   height_mm [max_triangles]
import bpy, sys, mathutils
a = sys.argv[sys.argv.index("--") + 1:]
src, out, tall = a[0], a[1], float(a[2]) / 1000
limit = int(a[3]) if len(a) > 3 else 100000
bpy.ops.wm.read_factory_settings(use_empty=True)
load = {"glb": bpy.ops.import_scene.gltf, "obj": bpy.ops.wm.obj_import,
        "fbx": bpy.ops.import_scene.fbx, "stl": bpy.ops.wm.stl_import}
load[src.rsplit(".", 1)[1].lower()](filepath=src)
sc = bpy.context.scene
parts = [o for o in sc.objects if o.type == "MESH"]
if not parts:
    raise SystemExit("no mesh in the file")
for o in sc.objects:
    o.select_set(o in parts)
bpy.context.view_layer.objects.active = parts[0]
bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
bpy.ops.object.make_single_user(object=True, obdata=True)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
def box():
    bpy.context.view_layer.update()
    p = [o.matrix_world @ mathutils.Vector(c) for o in parts
         for c in o.bound_box]
    return [[f(v[i] for v in p) for i in range(3)] for f in (min, max)]
lo, hi = box()
k = tall / (hi[2] - lo[2])          # true size, standing on the floor
move = mathutils.Vector((-(lo[0]+hi[0])/2, -(lo[1]+hi[1])/2, -lo[2]))
for o in parts:
    o.data.transform(mathutils.Matrix.Scale(k, 4)
                     @ mathutils.Matrix.Translation(move))
    o.data.update()
total = sum(len(p.vertices) - 2 for o in parts for p in o.data.polygons)
for o in parts:
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.remove_doubles(threshold=tall * 1e-5)
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    if total > limit:
        d = o.modifiers.new("d", "DECIMATE"); d.ratio = limit / total
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB",
                          export_apply=True, export_yup=True)
print("CLEAN size_mm", [round((b-a)*1000, 1) for a, b in zip(*box())],
      "triangles_in", total)
```

## 4. A turned product from a photo (bottle, jar, tin)

Read the outline off the straight-on photo as (radius, height) pairs in
mm, scaled by the measured height. Their width is measured OVER the
label, so the body radius is half of it LESS 0.4 mm:
the label is their artwork on a band 0.4 mm proud (at 0.25 mm the body
showed through). Put 3 to 6 points on every curve: with two on a shoulder
the highlight showed hard facets. No photo yet: ask. A guessed shape is
for practice only and never shown as their product (B20).

Label picture: the script prints `LABEL_PIXELS` (width x height). Make or
export the client's label in that shape, or the letters stretch. Before
any run: width : height = (radius x degrees x 0.01745) : label height.
Change ONLY the lines between the two dashed lines. Colours are linear
RGB. An olive oil that read well: `(0.42, 0.33, 0.015)`, see-through 1.
The liquid fills the whole shape: a fill line and air gap are not made
by this script, so say so if their photo shows one.

Liquid: dark syrup is an opaque smooth body with a clear coat
(`SEE_THROUGH = 0`). Honey, oil or juice need light through them
(`SEE_THROUGH = 1`): at 0 a jar of honey read as glazed ceramic; at 1,
with `LIQUID = (0.80, 0.30, 0.02)`, it read as a photographed jar. Clear
empty glass was not tried.

Invented example: a farm's date syrup; `label.png` stood in for the
client's print file. Save as `product.py`:
```python
# blender -b --factory-startup -P product.py -- label.png jar.glb
import bpy, math, sys
label, out = sys.argv[sys.argv.index("--") + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
# ---- the only lines to change for another product (all in mm) ----
# outline traced from a straight-on photo: (radius, height). Radius is
# half the measured width LESS 0.4, the label's thickness.
BODY = [(0,0),(30,0),(35,1.5),(37,5),(37,120),(36.6,126),(35,131.5),
        (31.8,137),(27,142),(22,146),(18.3,149.5),(16,153),(15,157),
        (15,170),(16.5,171),(16.5,174),(0,174)]
CAP = [(0,171),(17.6,171),(18,172),(18,188),(17,190),(0,190)]
LABEL = (30, 103, 200)      # from height, to height, degrees round
LIQUID = (0.035, 0.008, 0.002)          # linear RGB, not the hex value
SEE_THROUGH = 0.0           # 0 dark syrup; 1 light passes (honey, oil)
CAP_COLOUR, CAP_METAL = (0.45, 0.27, 0.09), 1.0
# --------------------------------------------------------------
MM = 0.001
def mat(name, color, rough, **more):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    for k, v in more.items():
        b.inputs[k.replace("_", " ")].default_value = v
    return m
def lathe(name, pts, material, seg=96, uv=False):
    verts, faces, uvs = [], [], []
    n = seg + 1 if uv else seg
    for r, z in pts:
        for i in range(n):
            a = 2 * math.pi * i / seg - math.pi * 1.5
            verts.append((r*MM*math.cos(a), r*MM*math.sin(a), z*MM))
    for j in range(len(pts) - 1):
        for i in range(seg):
            k = (i + 1) % n
            faces.append((j*n+i, j*n+k, (j+1)*n+k, (j+1)*n+i))
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces)
    if uv:
        layer = me.uv_layers.new()
        for p in me.polygons:
            for li in p.loop_indices:
                v = me.loops[li].vertex_index
                layer.data[li].uv = ((v % n) / seg, v // n)
    me.materials.append(material); me.shade_smooth()
    me.set_sharp_from_angle(angle=math.radians(40))
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    return o
lathe("liquid", BODY, mat("liquid", LIQUID, 0.06, IOR=1.48,
      Transmission_Weight=SEE_THROUGH, Coat_Weight=1.0 - SEE_THROUGH,
      Coat_Roughness=0.03))
lathe("cap", CAP, mat("cap", CAP_COLOUR, 0.32, Metallic=CAP_METAL))
# the label: the client's artwork. Its picture must have the shape
# (arc length) x (height), or the letters stretch: the script prints it
z0, z1, round_deg = LABEL
radius = max(r for r, z in BODY) + 0.4
arc = radius * math.radians(round_deg)
k = 2048 / max(arc, z1 - z0)             # longest side 2048 px
print("LABEL_PIXELS", round(arc * k), "x", round((z1 - z0) * k))
w = lathe("label", [(radius, z0), (radius, z1)],
          mat("label", (1, 1, 1), 0.55), uv=True)
keep = math.radians(round_deg) / 2
import bmesh
bm = bmesh.new(); bm.from_mesh(w.data)
drop = [f for f in bm.faces if abs(math.atan2(f.calc_center_median().x,
        -f.calc_center_median().y)) > keep]
bmesh.ops.delete(bm, geom=drop, context="FACES")
uvl = bm.loops.layers.uv.active
for f in bm.faces:
    for l in f.loops:
        a = math.atan2(l.vert.co.x, -l.vert.co.y)
        l[uvl].uv = ((a + keep) / (2 * keep), l[uvl].uv.y)
bm.to_mesh(w.data); bm.free()
m = w.data.materials[0]; t = m.node_tree.nodes.new("ShaderNodeTexImage")
t.image = bpy.data.images.load(label)
t.extension = "EXTEND"
m.node_tree.links.new(t.outputs["Color"],
    m.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB",
                          export_apply=True, export_yup=True)
```

For another product change `BODY`, `CAP`, the label heights and the
colours. Dark liquid in glass is the body in the liquid's colour, very
smooth, with a clear coat: cheaper and cleaner than glass plus liquid.
Clear empty glass was not tried.

## 5. Light, lens, material: looking photographed

`studio.py` (part 2 adds movement) does these, and each matters:
- A sweep: floor curving into the wall, so no horizon line cuts the thing.
- One large warm key high on one side, a thin tall strip on the other for
  the long glint on glass and metal, a weak cool fill in front.
- A dim warm world, so shadows are not black.
- Round light shapes (ELLIPSE): square ones left four-sided highlights.
- A 100 mm lens, far back, 9 degrees down (no wide-angle lean); f/5.6,
  focus on the front face. Flat things (wider than tall) are seen from 28
  degrees: at 9 degrees two tins read as a row of pucks.
- View transform AgX, medium high contrast; Cycles with denoising.
- Materials differ in roughness: paper 0.55, brushed metal 0.32, gloss
  0.06. One roughness for all reads as plastic.

## 6. What gives a cheap render away

Look at every picture at full size. Any one of these: remake.
- Default grey material, default sky, or one flat light from the camera.
- No contact shadow: the thing floats. Or a hard black shadow (B9).
- A horizon line behind the product; a flat empty fill (B7).
- Razor edges. Real edges have a small round (bevel 0.3 to 1 mm).
- Facets on a curve; a highlight made of flat squares.
- Plain primitive shapes (B16); parts that pass through each other.
- A label that wobbles, shows the body through it, or has soft small text.
- Everything sharp and everything the same shine; neon rims (B6).
- Wide lens close up; the product cut by the frame; half its name unseen.
- Grain or blotches: more samples, or denoising was off.
- Words or logos remade by you instead of their artwork (B20, B21).

Then hold it beside the nearest case picture. Lower is not done (B45).
