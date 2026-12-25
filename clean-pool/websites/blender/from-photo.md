# Blender: from the client's photos to a model

| Their thing | What works | What to ask by name |
|---|---|---|
| Bottle, jar, round tin | turn a traced outline (`blender/turned.md`) | photo, mm, label |
| A thing they have a model of | clean the GLB or OBJ | the model file |
| Anything else | the photo, or a film | photographs |

From one photo the back is a guess: never show a side you have not seen.

A supplied file is cleaned before anything else (`clean.py`): real size in
millimetres, standing on the floor, centred, doubled points joined,
faces turned outward, triangles capped. Tested on a copy moved 3 m, scaled
37 times and saved as OBJ: it came back 74.8 x 74.4 x 190 mm. That OBJ had
LOST the label picture. Prefer GLB; after cleaning, render and compare
with the photo. Faceted curves: `obj.data.shade_smooth()` and
`obj.data.set_sharp_from_angle(angle=0.7)`.

Save as `clean.py`:
```python
# blender -b --factory-startup -P clean.py -- in.(glb|obj) out.glb
#   height_mm [max_triangles]
import bpy, sys, mathutils
a = sys.argv[sys.argv.index("--") + 1:]
src, out, tall = a[0], a[1], float(a[2]) / 1000
limit = int(a[3]) if len(a) > 3 else 100000
bpy.ops.wm.read_factory_settings(use_empty=True)
load = {"glb": bpy.ops.import_scene.gltf, "obj": bpy.ops.wm.obj_import}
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
