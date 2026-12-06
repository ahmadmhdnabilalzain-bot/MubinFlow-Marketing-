"""Camera, depth of field and lights, with baked per-frame paths."""
import math

import bpy

from scene_build import hex_linear, make_linear, yup

# Measured with a white diffuse card 50 cm from the light, 64 samples:
# the card then reads `intensity` in linear light (see the research
# note). Sun: strength = intensity * pi.
AREA_K = 10.93
POINT_K = 39.5
SENSOR = 24.0


def empty(name, p):
    ob = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = yup(p)
    return ob


def key_path(ob, samples, first_frame):
    for k, p in enumerate(samples):
        ob.location = yup(p)
        ob.keyframe_insert("location", frame=first_frame + k)
    make_linear(ob)


def add_camera(job, fps):
    shot = job["shot"]
    c, cv = shot["camera"], shot["canvas"]
    cam = bpy.data.cameras.new("cam")
    cam.sensor_fit = "VERTICAL"
    cam.sensor_height = SENSOR
    fov = math.radians(c["fov"])
    cam.lens = SENSOR / (2 * math.tan(fov / 2))
    cam.clip_start, cam.clip_end = 1.0, 3000.0
    ob = bpy.data.objects.new("cam", cam)
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.scene.camera = ob
    target = empty("look", c["lookAt"])
    key_path(target, job["cameraLookAt"], 0)
    con = ob.constraints.new("TRACK_TO")
    con.target, con.track_axis, con.up_axis = target, "TRACK_NEGATIVE_Z", "UP_Y"
    key_path(ob, job["cameraPosition"], 0)
    d = c.get("dof")
    if d:
        focus = empty("focus", d["focus"])
        key_path(focus, job["cameraFocus"], 0)
        cam.dof.use_dof = True
        cam.dof.focus_object = focus
        # Lens radius r (cm) -> f-number N = focal / (2 r). Cycles takes
        # the focal length in mm as metres * 1e-3 of a Blender unit and
        # ignores the scene's unit scale, so one unit (here 1 cm) is
        # right when N = lens * 1e-3 / (2 r); measured on an edge.
        cam.dof.aperture_fstop = cam.lens * 1e-3 / (2 * d["aperture"])
    return ob


def add_lights(job):
    shot = job["shot"]
    for i, l in enumerate(shot["lights"]):
        kind = {"area": "AREA", "directional": "SUN", "point": "POINT"}
        ld = bpy.data.lights.new("light%d" % i, kind[l["kind"]])
        ld.color = hex_linear(l["color"])[:3]
        p = l["position"]
        t = l["target"]
        dist = sum((a - b) ** 2 for a, b in zip(p, t)) ** 0.5
        if l["kind"] == "area":
            ld.shape = "RECTANGLE" if l.get("sizeY") else "SQUARE"
            ld.size = l["size"]
            if l.get("sizeY"):
                ld.size_y = l["sizeY"]
            ld.energy = l["intensity"] * dist * dist * AREA_K
        elif l["kind"] == "directional":
            ld.energy = l["intensity"] * 3.1416
            ld.angle = math.radians(4)
        else:
            ld.shadow_soft_size = l["size"] / 10
            ld.energy = l["intensity"] * dist * dist * POINT_K
        ld.use_shadow = l["castShadow"]
        ob = bpy.data.objects.new("light%d" % i, ld)
        bpy.context.scene.collection.objects.link(ob)
        tgt = empty("lt%d" % i, t)
        con = ob.constraints.new("TRACK_TO")
        con.target, con.track_axis = tgt, "TRACK_NEGATIVE_Z"
        con.up_axis = "UP_Y"
        key_path(ob, job["lightPosition"][i], 0)
