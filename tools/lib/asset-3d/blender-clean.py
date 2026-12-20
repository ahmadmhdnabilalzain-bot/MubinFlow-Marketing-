"""Clean a generated mesh in Blender (LEDGER 4tl): one mesh, decimated to
the triangle budget, normals fixed, smooth shading, scaled to a real
size, centred and set on the ground (lowest point at y = 0), exported as
glb with its PBR materials. Prints one JSON line of what it did.

  python blender-clean.py in.glb out.glb [--tris 30000] [--height 0.2]
    [--texture 1024]
"""
import argparse
import json
import sys

import bpy
import bmesh
from mathutils import Vector


def tris(obj):
    obj.data.calc_loop_triangles()
    return len(obj.data.loop_triangles)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("dst")
    ap.add_argument("--tris", type=int, default=30000)
    ap.add_argument("--height", type=float, default=0.2)
    ap.add_argument("--texture", type=int, default=1024)
    a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:]
                      if "--" in sys.argv else sys.argv[1:])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=a.src)
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if not meshes:
        raise SystemExit("no mesh in " + a.src)
    bpy.ops.object.select_all(action="DESELECT")
    for o in meshes:
        o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if len(meshes) > 1:
        bpy.ops.object.join()
    obj = bpy.context.view_layer.objects.active
    before = tris(obj)
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(obj.data)
    bm.free()
    if before > a.tris:
        mod = obj.modifiers.new("decimate", "DECIMATE")
        mod.ratio = a.tris / before
        bpy.ops.object.modifier_apply(modifier=mod.name)
    for p in obj.data.polygons:
        p.use_smooth = True
    corners = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
    size_z = max(c.z for c in corners) - min(c.z for c in corners)
    k = a.height / size_z
    obj.scale = (k, k, k)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    corners = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
    obj.location.x -= (min(c.x for c in corners) + max(c.x for c in corners)) / 2
    obj.location.y -= (min(c.y for c in corners) + max(c.y for c in corners)) / 2
    obj.location.z -= min(c.z for c in corners)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    for img in bpy.data.images:
        if img.size[0] > a.texture or img.size[1] > a.texture:
            img.scale(a.texture, a.texture)
    bpy.ops.export_scene.gltf(filepath=a.dst, export_format="GLB",
                              export_apply=True, export_yup=True,
                              export_image_format="JPEG",
                              export_jpeg_quality=85)
    print(json.dumps({"trisBefore": before, "trisAfter": tris(obj),
                      "height": a.height}))


main()
