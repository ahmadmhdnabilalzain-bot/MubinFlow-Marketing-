# The hero title in Blender: the letters arrive as meshes already shaped
# and bevelled; this adds the material, the lights, the camera push and
# renders the seen frames over a transparent ground.
import json
import os
import sys

import bpy
from mathutils import Vector

job_file, out = sys.argv[sys.argv.index("--") + 1:][:2]
J = json.load(open(job_file, encoding="utf-8"))


def linear(hex_colour):
    def one(v):
        v = v / 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return tuple(one(int(hex_colour[i:i + 2], 16)) for i in (1, 3, 5))


def material(name, colour, rough, metal):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*linear(colour), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m


def solid(line, title, face, side):
    p, n, ix = line["positions"], line["normals"], line["indices"]
    verts = [tuple(p[i:i + 3]) for i in range(0, len(p), 3)]
    tris = [tuple(ix[i:i + 3]) for i in range(0, len(ix), 3)]
    me = bpy.data.meshes.new("line")
    me.from_pydata(verts, [], tris)
    me.materials.append(face)
    me.materials.append(side)
    for poly in me.polygons:
        flat = all(abs(n[v * 3 + 2]) > 0.99 for v in poly.vertices)
        poly.material_index = 0 if flat else 1
        poly.use_smooth = True
    me.normals_split_custom_set_from_vertices(
        [tuple(n[i:i + 3]) for i in range(0, len(n), 3)])
    ob = bpy.data.objects.new("line", me)
    bpy.context.collection.objects.link(ob)
    ob.parent = title
    # stand the letters up, front towards the camera on -Y
    ob.rotation_euler = (1.5708, 0, 0)
    ob.location = (0, 0, line["y"] - J["height"] / 2)


def area(name, loc, size, power, colour):
    light = bpy.data.lights.new(name, "AREA")
    light.size, light.energy = size, power
    light.color = linear(colour)
    ob = bpy.data.objects.new(name, light)
    bpy.context.collection.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = (-Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return ob


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
title = bpy.data.objects.new("title", None)
scene.collection.objects.link(title)
face = material("face", J["face"], 0.32, 0.55)
side = material("side", J["side"], 0.22, 0.9)
for line in J["lines"]:
    solid(line, title, face, side)

W, H, width = J["w"], J["h"], J["width"]
cam = bpy.data.cameras.new("cam")
cam.lens = 50
cam.sensor_width = 36
focal_px = cam.lens / cam.sensor_width * max(W, H)
distance = focal_px / J["px"]
cam.shift_y = (J["cy"] - H / 2) / max(W, H)
cam.clip_end = distance * 4
camera = bpy.data.objects.new("cam", cam)
scene.collection.objects.link(camera)
camera.rotation_euler = (1.5708, 0, 0)
scene.camera = camera

unit = width
area("key", (-unit * 0.5, -unit * 0.7, unit * 0.6), unit * 0.5,
     unit * unit * 14, "#EDEDED")
area("fill", (unit * 0.7, -unit * 0.8, -unit * 0.2), unit * 0.8,
     unit * unit * 4, "#C8D0DC")
area("rim", (unit * 0.3, unit * 0.35, unit * 0.45), unit * 0.3,
     unit * unit * 30, J["rim"])
sweep = area("sweep", (-unit, -unit * 0.35, unit * 0.1), unit * 0.08,
             unit * unit * 9, "#EDEDED")

world = bpy.data.worlds.new("w")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (
    0.16, 0.17, 0.2, 1)

r = scene.render
r.engine = "CYCLES"
scene.cycles.samples = J["samples"]
scene.cycles.use_denoising = True
r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100
r.fps = J["fps"]
r.film_transparent = True
r.image_settings.file_format = "PNG"
r.image_settings.color_mode = "RGBA"
r.use_persistent_data = True
scene.view_settings.view_transform = "Standard"
r.motion_blur_shutter = J["shutter"]

# only the box the letters can reach is rendered (the rest of the frame is
# transparent either way): same pixels, about five times quicker
half_w = J["width"] * J["px"] * 1.12 / W / 2 + 0.02
half_h = J["height"] * J["px"] * 1.12 / H / 2 + 0.03
mid = 1 - J["cy"] / H
r.use_border, r.use_crop_to_border = True, False
r.border_min_x, r.border_max_x = max(0, 0.5 - half_w), min(1, 0.5 + half_w)
r.border_min_y, r.border_max_y = max(0, mid - half_h), min(1, mid + half_h)

frames = J["frames"]
scene.frame_start, scene.frame_end = 1, len(frames)
for i, f in enumerate(frames):
    camera.location = (0, -(distance / f["push"] + J["depth"] / 2), 0)
    camera.keyframe_insert("location", frame=i + 1)
    title.scale = (f["grow"],) * 3
    title.keyframe_insert("scale", frame=i + 1)
    sweep.location.x = -unit + 2 * unit * i / max(1, len(frames) - 1)
    sweep.keyframe_insert("location", frame=i + 1)

for i, f in enumerate(frames):
    done = f"{out}/f{i + 1:04d}.png"
    # a frame already on disk is from an earlier run of this same job
    if not f["seen"] or os.path.exists(done):
        continue
    scene.frame_set(i + 1)
    r.use_motion_blur = f["fast"]
    r.filepath = f"{out}/part-{i + 1:04d}.png"
    bpy.ops.render.render(write_still=True)
    os.replace(r.filepath, done)
