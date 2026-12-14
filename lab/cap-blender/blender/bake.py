"""Bake AO and a lightmap for the opaque parts of one product.

  python3 bake.py bottle|lantern|phone [--size 1024] [--samples 96]
Needs blender/sources/<name>.blend (from build.py). Writes
public/models/<name>.ao.png and <name>.light.png, plus a 'UVBake' layer
saved back into the .blend. All opaque parts share one atlas image.
"""
import argparse
import math
import os
import time

import bpy

import common as c
import stills

SKIP = ("Glass", "Water", "Core", "Screen", "Lens", "Ring", "Front",
        "Shade")  # transmissive, emissive or glossy parts: not baked


def targets():
    return [o for o in bpy.data.objects if o.type == "MESH"
            and not any(k in o.name for k in SKIP)]


def unwrap_atlas(objs):
    """One shared UV layout ('UVBake') across all baked parts."""
    for o in objs:
        o.data.uv_layers.new(name="UVBake")
        o.data.uv_layers.active = o.data.uv_layers["UVBake"]
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66),
                             island_margin=0.015)
    bpy.ops.uv.pack_islands(margin=0.012)
    bpy.ops.object.mode_set(mode="OBJECT")


def bake_target(objs, img):
    """Give every baked part an active, unconnected image node."""
    for o in objs:
        for slot in o.material_slots:
            nt = slot.material.node_tree
            node = nt.nodes.new("ShaderNodeTexImage")
            node.image = img
            nt.nodes.active = node


def matte(objs, restore=None):
    """Metals have no diffuse: zero them so the lightmap shows irradiance.
    Returns the old values; pass them back as `restore` to undo."""
    old = {}
    for o in objs:
        for slot in o.material_slots:
            sock = slot.material.node_tree.nodes[
                "Principled BSDF"].inputs["Metallic"]
            old[slot.material.name] = sock.default_value
            sock.default_value = 0.0 if restore is None \
                else restore[slot.material.name]
    return old


def run_bake(kind, img, samples, **kw):
    s = bpy.context.scene
    s.cycles.samples = samples
    s.render.bake.margin = 6
    s.render.bake.use_clear = True
    bpy.ops.object.bake(type=kind, **kw)


def save(img, path, gray=False):
    img.filepath_raw = path
    img.file_format = "PNG"
    img.save()


def new_image(name, size, color):
    return bpy.data.images.new(name, size, size, alpha=False,
                               float_buffer=False, is_data=True) \
        if color is None else bpy.data.images.new(name, size, size)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("name")
    ap.add_argument("--size", type=int, default=1024)
    ap.add_argument("--samples", type=int, default=96)
    a = ap.parse_args()
    bpy.ops.wm.open_mainfile(filepath=os.path.join(c.HERE, "sources",
                                                   f"{a.name}.blend"))
    objs = targets()
    unwrap_atlas(objs)
    # bake under the neutral studio, whatever the poster mood is
    stills.world("bottle")
    stills.floor("bottle")
    stills.lights("bottle")
    stills.setup(a.size, a.samples)
    bpy.context.scene.cycles.device = "CPU"
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    out = c.OUT
    t0 = time.time()
    for kind, tag, kw in (("AO", "ao", {}),
                          ("DIFFUSE", "light",
                           {"pass_filter": {"DIRECT", "INDIRECT"}})):
        img = bpy.data.images.new(tag, a.size, a.size)
        metals = matte(objs) if kind == "DIFFUSE" else None
        bake_target(objs, img)
        run_bake(kind, img, a.samples, **kw)
        save(img, os.path.join(out, f"{a.name}.{tag}.png"))
        if metals:
            matte(objs, restore=metals)
    print(f"[bake] {a.name}: {len(objs)} parts, {a.size}px, "
          f"{round(time.time() - t0, 1)}s")
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(
        c.HERE, "sources", f"{a.name}.baked.blend"))


if __name__ == "__main__":
    main()
