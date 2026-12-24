"""Builds the folio of the picked picture and renders it from that
picture's own camera (Cycles).

Run: python -I hero_still.py SCREENS_DIR OUT.png [samples] [width]
"""
import json
import math
import os
import sys

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.append(HERE)
from hero_parts import (THICK, RIM, fit, hinge, place, screen,  # noqa: E402
                        slab)
from hero_light import light, material, shine  # noqa: E402
from hero_light import graze  # noqa: E402
from hero_relief import plate  # noqa: E402

def detail(i, spec, plan, w, h, mats):
    """The finger slot in an outer frame."""
    out = []
    if i in plan["slots"]:
        slot = slab(f"slot{i}", 0.075, 1.3, 0.035, 0, 0.02, 0.006,
                    mats["dark"])
        side = -1 if i == plan["slots"][0] else 1
        x = side * (w / 2 - RIM / 2 + 0.01)
        out.append((slot, (x, 0, 0)))
        lip = slab(f"slotlip{i}", 0.07, 0.022, 0.01, 0, 0.012, 0.004,
                   mats["edge"])
        out.append((lip, (x, -0.006, -0.665)))
    return [(o, (x, -THICK / 2 - 0.006 + y, z)) for o, (x, y, z) in out]


def notch(tray, q, h, mats):
    """A thumb notch cut into the lower frame of a tray."""
    cutter = slab("cutter", 1.7, 0.2, 0.09, 0, 0.2, 0.02, mats["dark"])
    place(cutter, q, (0, -THICK / 2 - 0.1, -h / 2))
    cut = tray.modifiers.new("notch", "BOOLEAN")
    cut.object, cut.operation = cutter, "DIFFERENCE"
    cut.material_mode = "TRANSFER"
    bpy.context.view_layer.objects.active = tray
    bpy.ops.object.modifier_apply(modifier=cut.name)
    bpy.data.objects.remove(cutter)
    lip = slab("notchlip", 1.56, 0.022, 0.01, 0, 0.012, 0.004,
               mats["edge"])
    place(lip, q, (0, -THICK / 2 - 0.006, -h / 2 + 0.11))
    return lip


def leaf(i, plan, q, mats, shots):
    """One leaf; returns its parts and its screen with the glass size."""
    spec, w, h = plan["leaves"][i], q[6], q[7]
    tray = slab(f"tray{i}", w, h, 0.3, -THICK / 2, THICK, 0.022,
                mats["metal"], rim=RIM, well=0.11, edge=mats["edge"])
    parts = [tray]
    place(tray, q)
    if i == plan["notch"]:
        parts.append(notch(tray, q, h, mats))
    for obj, at in detail(i, spec, plan, w, h, mats):
        place(obj, q, at)
        parts.append(obj)
    iw, ih = w - 2 * RIM - 0.1, h - 2 * RIM - 0.1
    line = slab(f"line{i}", iw + 0.09, ih + 0.09, 0.12, 0, 0.01, 0.003,
                mats["dark"])
    place(line, q, (0, -THICK / 2 + 0.09, 0))
    img = bpy.data.images.load(os.path.join(shots, spec["screen"]))
    glass = screen(f"screen{i}", iw, ih, shine(f"shot{i}", img),
                   spec["crop"], img)
    place(glass, q, (0, -THICK / 2 + 0.08, 0))
    if spec.get("rest") == "engraved":  # the screen waits behind the plan
        glass.hide_render = True
        cut = plate(f"plate{i}", iw, ih, mats["plate"])
        place(cut, q, (0, -THICK / 2 + 0.072, 0))
        parts.append(cut)
    return parts + [line], (glass, iw, ih)


def camera(size, degrees, width):
    cam = bpy.data.cameras.new("cam")
    cam.angle = math.radians(degrees)
    obj = bpy.data.objects.new("cam", cam)
    bpy.context.collection.objects.link(obj)
    half = size[0] / 200
    obj.location = (0, -half / math.tan(cam.angle / 2), 0)
    obj.rotation_euler = (math.pi / 2, 0, 0)
    scene = bpy.context.scene
    scene.camera = obj
    scene.render.resolution_x = width
    scene.render.resolution_y = round(width * size[1] / size[0])
    return -obj.location.y


def build(shots, samples, width):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    with open(os.path.join(HERE, "hero_layout.json")) as f:
        plan = json.load(f)
    size = plan["size"]
    d = camera(size, plan["lens_degrees"], width)

    def unit(p):
        return ((p[0] - size[0] / 2) / 100, (size[1] / 2 - p[1]) / 100)
    mats = {"metal": material("metal", (0.13, 0.134, 0.14), 0.42),
            "edge": material("edge", (0.66, 0.66, 0.66), 0.2),
            "hinge": material("hinge", (0.17, 0.125, 0.085), 0.34),
            "plate": material("plate", (0.085, 0.08, 0.076), 0.34),
            "dark": material("dark", (0.012, 0.014, 0.018), 0.7)}
    made = []
    for i, spec in enumerate(plan["leaves"]):
        q, miss = fit([unit(c) for c in spec["corners"]], spec["turn"], d)
        print(f"leaf{i} miss {miss * 100:.1f} px")
        parts, glass = leaf(i, plan, q, mats, shots)
        made.append({"q": q, "parts": parts, "glass": glass})
    for i, at in enumerate(plan["hinges"]):
        x, z = unit(at)
        y = -THICK / 2 - 0.02
        made[1]["parts"] += hinge(f"hinge{i}", x * (d + y) / d,
                                  z * (d + y) / d, y, mats["hinge"],
                                  mats["dark"])
    low = min(unit(c)[1] for s in plan["leaves"] for c in s["corners"])
    light(low - 0.04)
    plates = [o for m in made for o in m["parts"]
              if o.name.startswith("plate")]
    graze(plates)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.render.film_transparent = True
    scene.render.filter_size = 1.1
    scene.view_settings.view_transform = "Standard"
    return plan, d, made


if __name__ == "__main__":
    shots, out = sys.argv[1], sys.argv[2]
    build(shots, int(sys.argv[3]) if len(sys.argv) > 3 else 64,
          int(sys.argv[4]) if len(sys.argv) > 4 else 1720)
    bpy.context.scene.render.filepath = out
    bpy.ops.render.render(write_still=True)
