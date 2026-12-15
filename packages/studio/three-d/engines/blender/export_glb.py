"""Export a compiled shot's objects as one GLB: python export_glb.py
-- job.json out/. Writes out/model.glb and out/model.json (triangles,
materials, bytes, bounds in metres, Y up). No camera, no render.

Transforms are applied, PBR materials are kept, meshes are Draco
compressed and no texture is larger than MAX_TEXTURE_PX.
"""
import json
import os
import struct
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402

import scene_build  # noqa: E402

MAX_TEXTURE_PX = 2048
CM_TO_M = 0.01


def cap_textures(limit=MAX_TEXTURE_PX):
    """Scales every image down so that neither side passes `limit`."""
    for img in bpy.data.images:
        w, h = img.size
        if max(w, h) > limit:
            k = limit / max(w, h)
            img.scale(max(1, int(w * k)), max(1, int(h * k)))


def to_metres(objs):
    """The scene is in centimetres; the web reads metres. Each object
    is made its own mesh, scaled, and its transform baked in."""
    bpy.ops.object.select_all(action="DESELECT")
    for ob in objs:
        ob.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.make_single_user(object=True, obdata=True)
    for ob in objs:
        ob.location = ob.location * CM_TO_M
        ob.scale = ob.scale * CM_TO_M
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)


def uses_draco(path):
    """Whether the file carries Draco meshes. Some Blender builds (the
    pip `bpy` wheel) lack the Draco library and export plain meshes
    without failing, so the file is read, not assumed."""
    with open(path, "rb") as fh:
        head = fh.read(20)
        text = fh.read(struct.unpack("<I", head[12:16])[0])
    used = json.loads(text.decode("utf8")).get("extensionsUsed", [])
    return "KHR_draco_mesh_compression" in used


def facts(objs, path):
    """Counts read from the exported scene, not from the description."""
    deps = bpy.context.evaluated_depsgraph_get()
    tris, mats, lo, hi = 0, set(), [1e30] * 3, [-1e30] * 3
    for ob in objs:
        me = ob.evaluated_get(deps).to_mesh()
        me.calc_loop_triangles()
        tris += len(me.loop_triangles)
        mats.update(m.name for m in me.materials if m)
        for v in me.vertices:
            p = ob.matrix_world @ v.co
            y_up = (p.x, p.z, -p.y)
            lo = [min(a, b) for a, b in zip(lo, y_up)]
            hi = [max(a, b) for a, b in zip(hi, y_up)]
        ob.evaluated_get(deps).to_mesh_clear()
    r = lambda v: [round(x, 5) for x in v]  # noqa: E731
    return {"triangles": tris, "materials": len(mats),
            "bytes": os.path.getsize(path), "draco": uses_draco(path),
            "bounds":
            {"min": r(lo), "max": r(hi)}}


def export(path):
    bpy.ops.export_scene.gltf(
        filepath=path, export_format="GLB", use_selection=True,
        export_apply=True, export_yup=True, export_materials="EXPORT",
        export_image_format="AUTO", export_texcoords=True,
        export_normals=True, export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6)


def main():
    job = json.load(open(sys.argv[sys.argv.index("--") + 1]))
    out = sys.argv[sys.argv.index("--") + 2]
    os.makedirs(out, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.scale_length = 0.01
    bodies, _ = scene_build.add_objects(job, job.get("textureDir", "."))
    objs = [o for group in bodies.values() for o in group]
    if not objs:
        raise SystemExit("the shot has no objects to export")
    to_metres(objs)
    cap_textures()
    bpy.ops.object.select_all(action="DESELECT")
    for ob in objs:
        ob.select_set(True)
    path = os.path.join(out, "model.glb")
    export(path)
    with open(os.path.join(out, "model.json"), "w") as fh:
        json.dump(facts(objs, path), fh)


main()
