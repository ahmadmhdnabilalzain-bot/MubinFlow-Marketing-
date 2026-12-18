"""Blender and FBX export of the prop library (LEDGER 4oa).

Imports each held .glb into Blender (bpy), then saves a .blend and a
binary .fbx beside it with the textures embedded. Needs
`pip install bpy` (see lab/cap-blender). Run:
    python3 tools/props-blend.py <held-dir> [id ...]
"""
import os
import sys

import bpy


def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def convert(held, pid):
    d = os.path.join(held, pid)
    glb = os.path.join(d, pid + ".glb")
    clear()
    bpy.ops.import_scene.gltf(filepath=glb)
    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    tris = sum(len(o.data.polygons) for o in meshes)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(d, pid + ".blend"))
    bpy.ops.export_scene.fbx(
        filepath=os.path.join(d, pid + ".fbx"),
        path_mode="COPY",
        embed_textures=True,
        apply_scale_options="FBX_SCALE_ALL",
    )
    print(f"{pid}: {len(meshes)} meshes, {tris} faces")


def main(argv):
    held = argv[0]
    ids = argv[1:] or sorted(
        n for n in os.listdir(held)
        if os.path.exists(os.path.join(held, n, n + ".glb"))
    )
    for pid in ids:
        convert(held, pid)


if __name__ == "__main__":
    main(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv
         else sys.argv[1:])
