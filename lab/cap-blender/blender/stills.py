"""Cycles still of one product on a seamless studio floor.

  python3 stills.py bottle --size 2048 --samples 128 --out shots/x.jpg
Appends the render time to blender/render_times.json.
"""
import argparse
import json
import math
import os
import time

import bpy
from mathutils import Vector

import common as c

HDR = os.path.join(c.LAB, "public", "hdr", "studio_small_09_1k.hdr")
LOG = os.path.join(c.HERE, "render_times.json")
# per product: target height, camera distance, elevation deg, azimuth deg
VIEW = {"bottle": (0.235, 0.80, 8, -14), "lantern": (0.215, 0.74, 9, -22),
        "phone": (0.1475, 0.40, 10, 22)}
# mood: world strength, backdrop and floor colour (lantern is an evening shot)
MOOD = {"bottle": (0.9, (1.25, 1.28, 1.35), (1.25, 1.28, 1.35)),
        "lantern": (0.22, (0.03, 0.034, 0.045), (0.05, 0.055, 0.07)),
        "phone": (0.9, (1.25, 1.28, 1.35), (1.25, 1.28, 1.35))}


def world(name):
    strength, back, _ = MOOD[name]
    w = bpy.context.scene.world or bpy.data.worlds.new("W")
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    env = nt.nodes.new("ShaderNodeTexEnvironment")
    env.image = bpy.data.images.load(HDR)
    lp = nt.nodes.new("ShaderNodeLightPath")
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.inputs[7].default_value = (*back, 1)  # backdrop colour
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs[0])
    nt.links.new(env.outputs[0], mix.inputs[6])
    nt.links.new(mix.outputs[2], nt.nodes["Background"].inputs[0])
    nt.nodes["Background"].inputs[1].default_value = strength


def floor(name, size=60.0):
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, 0))
    f = bpy.context.active_object
    f.is_shadow_catcher = True  # floor = backdrop colour + shadows only
    f.data.materials.append(c.material("Floor", (*MOOD[name][2], 1),
                                       rough=0.6))
    return f


def lights(name):
    k = 0.22 if name == "lantern" else 1.0
    for loc, energy, size in (((-0.4, -0.3, 0.95), 70 * k, 0.5),
                              ((0.6, 0.5, 0.35), 40 * k, 0.4)):
        bpy.ops.object.light_add(type="AREA", location=loc)
        lt = bpy.context.active_object
        lt.data.energy, lt.data.size = energy, size
        d = Vector((0, 0, 0.1)) - lt.location
        lt.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def camera(name):
    h, dist, elev, az = VIEW[name]
    bpy.ops.object.camera_add()
    cam = bpy.context.active_object
    cam.data.lens, cam.data.sensor_width = 85, 36
    cam.data.sensor_fit, cam.data.sensor_height = "VERTICAL", 36
    e, a = math.radians(elev), math.radians(az)
    cam.location = (dist * math.sin(a) * math.cos(e),
                    -dist * math.cos(a) * math.cos(e),
                    h / 2 + dist * math.sin(e))
    aim = Vector((0, 0, h * 0.5))
    look = (aim - cam.location).to_track_quat("-Z", "Y")
    cam.rotation_euler = look.to_euler()
    bpy.context.scene.camera = cam


def setup(size, samples, aspect=1.0):
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.device, s.cycles.samples = "CPU", samples
    s.cycles.use_denoising = True
    s.cycles.transparent_max_bounces = 16
    s.cycles.glossy_bounces = s.cycles.transmission_bounces = 12
    s.render.resolution_x = size
    s.render.resolution_y = int(size / aspect)
    s.view_settings.view_transform = "AgX"
    s.render.image_settings.file_format = "JPEG"
    s.render.image_settings.quality = 90


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("name")
    ap.add_argument("--size", type=int, default=512)
    ap.add_argument("--samples", type=int, default=32)
    ap.add_argument("--aspect", type=float, default=1.6)
    ap.add_argument("--out", default=None)
    a = ap.parse_args()
    bpy.ops.wm.open_mainfile(filepath=os.path.join(c.HERE, "sources",
                                                   f"{a.name}.blend"))
    world(a.name)
    floor(a.name)
    lights(a.name)
    camera(a.name)
    setup(a.size, a.samples, a.aspect)
    out = a.out or os.path.join(c.LAB, "shots", f"{a.name}-cycles.jpg")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    bpy.context.scene.render.filepath = out
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    dt = round(time.time() - t0, 1)
    log = json.load(open(LOG)) if os.path.exists(LOG) else []
    log.append({"product": a.name, "px": a.size, "samples": a.samples,
                "seconds": dt, "file": os.path.relpath(out, c.LAB)})
    json.dump(log, open(LOG, "w"), indent=1)
    print(f"[stills] {a.name} {a.size}px {a.samples}spp {dt}s -> {out}")


if __name__ == "__main__":
    main()
