"""Cycles still of all three products together (poster / Open Graph).

  python3 gallery_still.py --size 2048 --samples 96 [--aspect 1.777]
Appends the render time to blender/render_times.json.
"""
import argparse
import json
import os
import time

import bpy

import common as c
import stills

X = {"bottle": -0.17, "lantern": 0.0, "phone": 0.17}
Y = {"bottle": -0.05, "lantern": 0.06, "phone": -0.05}
ROT = {"bottle": 0, "lantern": -20, "phone": 25}


def append(name):
    path = os.path.join(c.HERE, "sources", f"{name}.blend")
    with bpy.data.libraries.load(path) as (src, dst):
        dst.objects = src.objects
    objs = [o for o in dst.objects if o is not None]
    for o in objs:
        bpy.context.collection.objects.link(o)
    return objs


def place(name, objs):
    roots = [o for o in objs if o.parent is None]
    for o in roots:
        o.location.x += X[name]
        o.rotation_euler[2] += stills.math.radians(ROT[name])
        o.location.y += Y[name]


def dim_glow():
    """Daylight set: the lantern glow would blow out beside the others."""
    for m in bpy.data.materials:
        if m.name.startswith("LinenShade"):
            m.node_tree.nodes["Principled BSDF"].inputs[
                "Emission Strength"].default_value = 0.3


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--size", type=int, default=1024)
    ap.add_argument("--samples", type=int, default=32)
    ap.add_argument("--aspect", type=float, default=1.777)
    ap.add_argument("--out", default=None)
    a = ap.parse_args()
    c.reset()
    for name in X:
        place(name, append(name))
    dim_glow()
    stills.VIEW["gallery"] = (0.3, 0.78, 7, 0)
    stills.MOOD["gallery"] = stills.MOOD["bottle"]
    stills.world("gallery")
    stills.floor("gallery")
    stills.lights("gallery")
    stills.camera("gallery")
    stills.setup(a.size, a.samples, a.aspect)
    sc = bpy.context.scene
    sc.camera.data.lens = 70
    sc.view_settings.exposure = -0.6  # the lantern glow blows out else
    out = a.out or os.path.join(c.LAB, "shots", "gallery-cycles.jpg")
    sc.render.filepath = out
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    dt = round(time.time() - t0, 1)
    log = json.load(open(stills.LOG)) if os.path.exists(stills.LOG) else []
    log.append({"product": "gallery", "px": a.size, "samples": a.samples,
                "seconds": dt, "file": os.path.relpath(out, c.LAB)})
    json.dump(log, open(stills.LOG, "w"), indent=1)
    print(f"[gallery] {a.size}px {a.samples}spp {dt}s -> {out}")


if __name__ == "__main__":
    main()
