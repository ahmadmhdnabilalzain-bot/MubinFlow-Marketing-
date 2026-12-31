"""Build one product, save the .blend and export a raw GLB.

  python3 build.py bottle|lantern|phone
Writes blender/sources/<name>.blend and public/models/<name>.raw.glb.
"""
import os
import sys

import bpy
from mathutils import Vector

import common as c
import bottle
import lantern
import phone

PRODUCTS = {"bottle": bottle, "lantern": lantern, "phone": phone}
SRC = os.path.join(c.HERE, "sources")


def ground(objs):
    """Move parts so the lowest point sits on z = 0, centred on x, y."""
    pts = [o.matrix_world @ Vector(v) for o in objs for v in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts),
                 min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), 0))
    shift = Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z))
    for o in objs:
        o.location -= shift
    bpy.context.view_layer.update()


def export(path, objs, extra=None):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    opts = dict(filepath=path, export_format="GLB", use_selection=True,
                export_apply=True, export_yup=True, export_cameras=False,
                export_lights=False, export_image_format="AUTO")
    opts.update(extra or {})
    bpy.ops.export_scene.gltf(**opts)


def main(name):
    c.reset()
    objs = PRODUCTS[name].build()
    ground(objs)
    os.makedirs(SRC, exist_ok=True)
    os.makedirs(c.OUT, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SRC, f"{name}.blend"))
    out = os.path.join(c.OUT, f"{name}.raw.glb")
    export(out, objs)
    print(f"[build] {name}: {len(objs)} parts, "
          f"{c.face_count(objs)} faces, {os.path.getsize(out)} bytes")


if __name__ == "__main__":
    main(sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv
         else sys.argv[1])
