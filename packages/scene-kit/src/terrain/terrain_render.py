"""Draw a place scene (JSON from scene.ts) headless and render a flyover.

python terrain_render.py scene.json out/ [--frames a:b] [--step n]
[--samples n] [--engine cycles|eevee]
"""
import json
import math
import os
import sys
import time

import bpy
import bmesh
from mathutils import Vector


def arg(name, default=None):
    a = sys.argv
    return a[a.index(name) + 1] if name in a else default


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene


def terrain(sc, job, tex):
    g, w, d = job["grid"], job["metres"]["width"], job["metres"]["depth"]
    ex, cols, rows = job["exaggeration"], g["cols"], g["rows"]
    bm = bmesh.new()
    verts = []
    for r in range(rows):
        for c in range(cols):
            x = (c / (cols - 1) - 0.5) * w
            y = (0.5 - r / (rows - 1)) * d
            verts.append(bm.verts.new((x, y, g["heights"][r * cols + c] * ex)))
    uv = bm.loops.layers.uv.new("UVMap")
    for r in range(rows - 1):
        for c in range(cols - 1):
            q = [verts[r * cols + c], verts[r * cols + c + 1],
                 verts[(r + 1) * cols + c + 1], verts[(r + 1) * cols + c]]
            f = bm.faces.new(q)
            f.smooth = True
            for lp, (cc, rr) in zip(f.loops, [(c, r), (c + 1, r),
                                              (c + 1, r + 1), (c, r + 1)]):
                lp[uv].uv = (cc / (cols - 1), 1 - rr / (rows - 1))
    return mesh_object("Terrain", bm, ground_material(tex))


def mesh_object(name, bm, mat):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(mat)
    return ob


def ground_material(tex):
    m = bpy.data.materials.new("Ground")
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    img = nt.nodes.new("ShaderNodeTexImage")
    img.image = bpy.data.images.load(tex)
    img.interpolation = "Cubic"
    nt.links.new(img.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.92
    return m


def buildings(job):
    ex = job["exaggeration"]
    bm = bmesh.new()
    for b in job["buildings"]:
        z0 = (b["base"] + b["minHeight"]) * ex
        top = (b["base"] + b["height"]) * ex
        vs = [bm.verts.new((x, y, z0)) for x, y in b["ring"]]
        try:
            f = bm.faces.new(vs)
        except ValueError:
            continue
        res = bmesh.ops.extrude_face_region(bm, geom=[f])
        up = [v for v in res["geom"] if isinstance(v, bmesh.types.BMVert)]
        bmesh.ops.translate(bm, verts=up, vec=(0, 0, top - z0))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    m = bpy.data.materials.new("Buildings")
    m.use_nodes = True
    m.node_tree.nodes["Principled BSDF"].inputs["Base Color"] \
        .default_value = (0.62, 0.60, 0.57, 1)
    m.node_tree.nodes["Principled BSDF"].inputs["Roughness"] \
        .default_value = 0.8
    return mesh_object("Buildings", bm, m)


def surround(job):
    """A wide sand plane so the horizon is land, not void."""
    lo = job["grid"]["min"] * job["exaggeration"] - 1.5
    bm = bmesh.new()
    s = 150000
    vs = [bm.verts.new(v) for v in
          [(-s, -s, lo), (s, -s, lo), (s, s, lo), (-s, s, lo)]]
    bm.faces.new(vs)
    m = bpy.data.materials.new("Surround")
    m.use_nodes = True
    m.node_tree.nodes["Principled BSDF"].inputs["Base Color"] \
        .default_value = (0.55, 0.43, 0.28, 1)
    return mesh_object("Surround", bm, m)


def sky_and_sun(sc):
    w = bpy.data.worlds.new("Sky")
    w.use_nodes = True
    nt = w.node_tree
    sky = nt.nodes.new("ShaderNodeTexSky")
    sky.sky_type = "MULTIPLE_SCATTERING"
    sky.sun_elevation = math.radians(38)
    sky.sun_rotation = math.radians(250)
    sky.air_density = 1.0
    sky.sun_intensity = 0.25
    nt.links.new(sky.outputs["Color"], nt.nodes["Background"].inputs["Color"])
    sc.world = w


def camera(sc, job):
    cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
    cam.data.lens = 28
    cam.data.clip_end = 40000
    sc.collection.objects.link(cam)
    sc.camera = cam
    for k in job["flight"]["keys"]:
        cam.location = Vector(k["pos"])
        look = Vector(k["target"]) - cam.location
        cam.rotation_euler = look.to_track_quat("-Z", "Y").to_euler()
        cam.keyframe_insert("location", frame=k["frame"])
        cam.keyframe_insert("rotation_euler", frame=k["frame"])
    return cam


def configure(sc, job, engine, samples):
    r = job["render"]
    sc.render.resolution_x, sc.render.resolution_y = r["width"], r["height"]
    sc.render.resolution_percentage = 100
    sc.render.fps = r["fps"]
    sc.frame_start, sc.frame_end = 1, job["flight"]["frames"]
    sc.render.image_settings.file_format = "PNG"
    sc.view_settings.view_transform = "Khronos PBR Neutral"
    sc.view_settings.exposure = -2.2
    if engine == "eevee":
        sc.render.engine = "BLENDER_EEVEE"
        sc.eevee.taa_render_samples = samples
        return
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.denoiser = "OPENIMAGEDENOISE"
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.max_bounces = 3


def main():
    job = json.load(open(sys.argv[sys.argv.index("--") + 1]
                         if "--" in sys.argv else sys.argv[1]))
    out = arg("--out", sys.argv[2])
    os.makedirs(out, exist_ok=True)
    sc = reset()
    terrain(sc, job, job["texture"])
    if job["buildings"]:
        buildings(job)
    surround(job)
    sky_and_sun(sc)
    camera(sc, job)
    configure(sc, job, arg("--engine", "cycles"), int(arg("--samples", "32")))
    a, b = (arg("--frames", "1:%d" % job["flight"]["frames"])).split(":")
    step = int(arg("--step", "1"))
    done = []
    for f in range(int(a), int(b) + 1, step):
        t0 = time.time()
        sc.frame_set(f)
        sc.render.filepath = os.path.join(out, "frame_%04d.png" % f)
        bpy.ops.render.render(write_still=True)
        done.append([f, round(time.time() - t0, 2)])
    json.dump({"frames": done}, open(os.path.join(out, "timing.json"), "w"))


main()
