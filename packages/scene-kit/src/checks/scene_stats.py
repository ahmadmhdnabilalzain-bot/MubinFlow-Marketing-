"""Writes a model summary of the open Blender scene as JSON.

Run: blender -b scene.blend -P scene_stats.py -- out.json
The same fields as ModelStats in model-stats.ts.
"""
import json
import sys

import bmesh
import bpy


def mesh_stat(obj):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.faces.ensure_lookup_table()
    open_e = sum(1 for e in bm.edges if len(e.link_faces) == 1)
    over = sum(1 for e in bm.edges if len(e.link_faces) > 2)
    tris = sum(len(f.verts) - 2 for f in bm.faces)
    # A face is flipped when its normal points toward the object centre.
    centre = sum((v.co for v in bm.verts), bm.verts[0].co * 0) / max(
        1, len(bm.verts))
    flipped = sum(1 for f in bm.faces
                  if f.normal.dot(f.calc_center_median() - centre) < 0)
    bm.free()
    return {"name": obj.name, "triangles": tris, "openEdges": open_e,
            "overSharedEdges": over, "flippedNormals": flipped,
            "scale": list(obj.scale)}


def texture_stats():
    out, missing = [], []
    for img in bpy.data.images:
        if img.source != "FILE":
            continue
        if img.size[0] == 0:
            missing.append(img.name)
            continue
        out.append({"name": img.name, "width": img.size[0],
                    "height": img.size[1],
                    "bytes": img.size[0] * img.size[1] * 4})
    return out, missing


def main():
    path = sys.argv[sys.argv.index("--") + 1]
    tex, missing = texture_stats()
    meshes = [mesh_stat(o) for o in bpy.data.objects if o.type == "MESH"]
    size = len(open(bpy.data.filepath, "rb").read()) if bpy.data.filepath else 0
    with open(path, "w") as f:
        json.dump({"source": "blender", "fileBytes": size, "meshes": meshes,
                   "textures": tex, "missingTextures": missing}, f)


main()
