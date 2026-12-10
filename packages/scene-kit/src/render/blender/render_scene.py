"""Scene job to renders. Usage (inside the bpy Python):

  python -I render_scene.py -- inspect job.json bounds.json
  python -I render_scene.py -- render job.json outdir

Writes per pose: <label>.png (beauty, RGBA), <label>_depth.png (16 bit),
<label>_mask.png (object ids) and <label>_mask_<id>.png (one per object),
plus manifest.json.
"""
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import numpy as np  # noqa: E402

import build  # noqa: E402
import passes  # noqa: E402


def argv():
    return sys.argv[sys.argv.index("--") + 1:]


def inspect(job_file, out_file):
    job = json.load(open(job_file))
    bpy.ops.wm.read_factory_settings(use_empty=True)
    result = {}
    for o in job["models"]:
        objs = build.import_model(o)
        lo, hi = build.model_world_bounds(objs)
        result[o] = {"min": lo, "max": hi,
                     "size": [h - l for l, h in zip(lo, hi)],
                     "center": [(l + h) / 2 for l, h in zip(lo, hi)]}
        for ob in objs:
            bpy.data.objects.remove(ob)
    json.dump(result, open(out_file, "w"))


def configure(job):
    sc = bpy.context.scene
    cv = job["canvas"]
    sc.render.resolution_x, sc.render.resolution_y = cv["width"], cv["height"]
    sc.render.resolution_percentage = 100
    sc.render.engine = "CYCLES"
    cy = sc.cycles
    cy.device, cy.samples, cy.seed = "CPU", job["samples"], job["seed"]
    cy.use_denoising, cy.denoiser = True, "OPENIMAGEDENOISE"
    cy.max_bounces = 6
    sc.render.threads_mode = "AUTO"
    sc.view_settings.view_transform = "Khronos PBR Neutral"
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    bg = job["background"]
    sc.render.film_transparent = "transparent" in bg
    sc.world = build.make_world(bg)


def render_pose(job, cam, pose, out, near_far, groups):
    sc = bpy.context.scene
    build.aim(cam, pose, job["camera"]["focus"])
    label = pose.get("label") or "view"
    files = {}
    if "beauty" in job["passes"]:
        sc.render.filepath = os.path.join(out, label + ".png")
        bpy.ops.render.render(write_still=True)
        files["beauty"] = label + ".png"
    if "depth" in job["passes"]:
        files["depth"] = passes.depth(sc, out, label, near_far, job)
    if "normal" in job["passes"]:
        files["normal"] = passes.normals(sc, out, label)
    if "mask" in job["passes"]:
        files["masks"] = passes.masks(sc, out, label, job, groups)
    return {"label": label, "pose": pose, "files": files}


def render(job_file, out):
    job = json.load(open(job_file))
    os.makedirs(out, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = "METRIC"
    configure(job)
    groups = build.add_objects(job)
    build.add_floor(job)
    build.add_lights(job)
    cam = build.add_camera(job)
    near_far = passes.near_far(job)
    t0 = time.time()
    frames = [render_pose(job, cam, p, out, near_far, groups)
              for p in job["poses"]]
    json.dump({"name": job["name"], "frames": frames,
               "depth": {"near": near_far[0], "far": near_far[1],
                         "encoding": "16-bit grey, 0 = near, 1 = far"},
               "seconds": round(time.time() - t0, 2)},
              open(os.path.join(out, "manifest.json"), "w"), indent=1)


if __name__ == "__main__":
    a = argv()
    (inspect if a[0] == "inspect" else render)(a[1], a[2])
