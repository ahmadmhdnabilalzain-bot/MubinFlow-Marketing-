# Shared by the 3D templates (tpl_*.py): job in, scene set up, frames
# out, a small report written. Run by blender-tpl-*.ts, never by hand.
import json
import math
import sys

import bpy
from mathutils import Vector


def shapes_only_for_a_test(j):
    """A scene built from shapes is never a client render (5bd)."""
    if j.get("use") not in ("camera-plan", "test"):
        raise SystemExit(
            "refused: this scene is built from shapes, for a camera plan "
            "or a test only; for a client render give a supplied, scanned "
            "or generated model")


def job():
    with open(sys.argv[sys.argv.index("--") + 1]) as f:
        return json.load(f)


def start(j, engine="CYCLES"):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    r = sc.render
    r.resolution_x, r.resolution_y = j["width"], j["height"]
    r.resolution_percentage = 100
    r.fps = j["fps"]
    sc.frame_start, sc.frame_end = 1, j["frames"]
    r.engine = "CYCLES" if engine == "CYCLES" else "BLENDER_EEVEE"
    if engine == "CYCLES":
        c = sc.cycles
        c.device, c.samples = "CPU", j.get("samples", 48)
        c.use_denoising = True
        c.use_adaptive_sampling = True
    sc.view_settings.view_transform = "Khronos PBR Neutral"
    return sc


def world(color, strength=1.0):
    w = bpy.data.worlds.new("W")
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs[0].default_value = color
    bg.inputs[1].default_value = strength
    bpy.context.scene.world = w
    return w


def camera(loc, target, lens):
    cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
    bpy.context.scene.collection.objects.link(cam)
    cam.location = loc
    cam.data.lens = lens
    t = bpy.data.objects.new("Aim", None)
    bpy.context.scene.collection.objects.link(t)
    t.location = target
    k = cam.constraints.new("TRACK_TO")
    k.target, k.track_axis, k.up_axis = t, "TRACK_NEGATIVE_Z", "UP_Y"
    bpy.context.scene.camera = cam
    return cam, t


def area(name, loc, target, size, power, color=(1, 1, 1)):
    d = bpy.data.lights.new(name, "AREA")
    d.size, d.energy, d.color = size, power, color
    o = bpy.data.objects.new(name, d)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    v = Vector(target) - Vector(loc)
    o.rotation_euler = v.to_track_quat("-Z", "Y").to_euler()
    return o


def principled(name, base, rough=0.5, metal=0.0, **kw):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = base
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    for k, v in kw.items():
        p.inputs[k.replace("_", " ")].default_value = v
    return m


def render(sc, j, out, frames=None):
    """Stills at the listed frames (PNG), else the whole film (mp4)."""
    r = sc.render
    if frames:
        r.image_settings.file_format = "PNG"
        for f in frames:
            sc.frame_set(f)
            r.filepath = "%s_%04d.png" % (out, f)
            bpy.ops.render.render(write_still=True)
        return
    r.image_settings.media_type = "VIDEO"
    r.image_settings.file_format = "FFMPEG"
    r.ffmpeg.format, r.ffmpeg.codec = "MPEG4", "H264"
    r.ffmpeg.constant_rate_factor = "HIGH"
    r.filepath = out + ".mp4"
    bpy.ops.render.render(animation=True)


def report(j, data):
    data["blender"] = bpy.app.version_string
    with open(j["report"], "w") as f:
        json.dump(data, f, indent=1)


def import_model(path):
    ext = path.lower().rsplit(".", 1)[-1]
    ops = {"glb": bpy.ops.import_scene.gltf, "gltf": bpy.ops.import_scene.gltf,
           "obj": bpy.ops.wm.obj_import, "fbx": bpy.ops.import_scene.fbx}
    before = set(bpy.data.objects)
    ops[ext](filepath=path)
    return [o for o in bpy.data.objects if o not in before]


def bounds(objs):
    pts = [o.matrix_world @ Vector(c) for o in objs
           if o.type == "MESH" for c in o.bound_box]
    lo = Vector([min(p[i] for p in pts) for i in range(3)])
    hi = Vector([max(p[i] for p in pts) for i in range(3)])
    return lo, hi


def spin_keys(obj, frames, turns=1):
    """A whole number of turns over `frames`; the last frame is the one
    before the first, so the loop has no repeated pose."""
    obj.rotation_mode = "XYZ"
    for f, a in ((1, 0.0), (frames + 1, 2 * math.pi * turns)):
        obj.rotation_euler[2] = a
        obj.keyframe_insert("rotation_euler", index=2, frame=f)
    for fc in obj.animation_data.action.layers[0].strips[0].channelbag(
            obj.animation_data.action.slots[0]).fcurves:
        for k in fc.keyframe_points:
            k.interpolation = "LINEAR"
