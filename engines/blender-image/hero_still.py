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
from hero_plan import mill  # noqa: E402
from hero_light import light, material, shine  # noqa: E402

FILES = {"broker": "insurance-brokers/broker-home.webp",
         "marketing": "marketing/marketing-dashboard.png",
         "projects": "projects/projects-project-home.png"}


def leaf(i, spec, q, mats, shots):
    w, h = q[6], q[7]
    tray = slab(f"leaf{i}", w, h, 0.34, -THICK / 2, THICK, 0.09,
                mats["metal"], rim=RIM, well=0.11)
    place(tray, q)
    iw, ih = w - 2 * RIM - 0.14, h - 2 * RIM - 0.14
    face = -THICK / 2 + 0.085
    img = bpy.data.images.load(os.path.join(shots, FILES[spec["screen"]]))
    lit = shine(f"shot{i}", img)
    top = 0.0
    if spec.get("plan"):
        sh = iw / 1.55
        top = (ih - sh) / 2
        ph = ih - sh - 0.08
        plate = slab(f"plate{i}", iw, ph, 0.12, 0, 0.12, 0.02,
                     mats["plate"])
        mill(plate, iw, ph, 0.0, mats["cut"])
        place(plate, q, (0, face - 0.04, -(ih - ph) / 2))
        ih = sh
    glass = screen(f"screen{i}", iw, ih, lit, spec["crop"], img)
    place(glass, q, (0, face, top))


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
    mats = {"metal": material("metal", (0.23, 0.24, 0.26), 0.34),
            "plate": material("plate", (0.27, 0.28, 0.3), 0.4),
            "cut": material("cut", (0.17, 0.18, 0.2), 0.3),
            "dark": material("dark", (0.02, 0.022, 0.026), 0.5)}
    poses = []
    for i, spec in enumerate(plan["leaves"]):
        q, miss = fit([unit(c) for c in spec["corners"]], spec["turn"], d)
        print(f"leaf{i} miss {miss * 100:.1f} px", q.round(3).tolist())
        leaf(i, spec, q, mats, shots)
        poses.append(q)
    for i, at in enumerate(plan["hinges"]):
        x, z = unit(at)
        y = -THICK / 2 - 0.02
        hinge(f"hinge{i}", x * (d + y) / d, z * (d + y) / d, y,
              mats["metal"], mats["dark"])
    for i, (sx, sy, lean) in enumerate(plan["slots"]):
        x, z = unit((sx, sy))
        y = -THICK / 2 - 0.55
        slot = slab(f"slot{i}", 0.13, 1.35, 0.06, 0, 0.05, 0.02,
                    mats["dark"])
        slot.location = (x * (d + y) / d, y, z * (d + y) / d)
        slot.rotation_euler = (0, lean, 0)
    low = min(unit(c)[1] for s in plan["leaves"] for c in s["corners"])
    x, z = unit(plan["notch"])
    notch = slab("notch", 1.8, 0.11, 0.05, 0, 0.05, 0.02, mats["dark"])
    notch.location = (x, -THICK / 2 - 0.03, z)
    light(low - 0.04)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.render.film_transparent = True
    scene.render.filter_size = 1.1
    scene.view_settings.view_transform = "Standard"


if __name__ == "__main__":
    shots, out = sys.argv[1], sys.argv[2]
    build(shots, int(sys.argv[3]) if len(sys.argv) > 3 else 64,
          int(sys.argv[4]) if len(sys.argv) > 4 else 1720)
    bpy.context.scene.render.filepath = out
    bpy.ops.render.render(write_still=True)
