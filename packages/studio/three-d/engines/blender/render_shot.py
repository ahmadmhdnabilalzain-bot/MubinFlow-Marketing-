"""Render a compiled shot headless: python render_shot.py job.json out/.

Options after the paths: --frames a:b  --samples n  --engine cycles|eevee
--denoise 0|1  --threads n  --no-render (simulate only)
"""
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402

import camera_lights  # noqa: E402
import scene_build  # noqa: E402
import sim  # noqa: E402


def arg(name, default=None):
    a = sys.argv
    return a[a.index(name) + 1] if name in a else default


def configure(job, engine):
    sc = bpy.context.scene
    shot = job["shot"]
    cv, r = shot["canvas"], shot["render"]
    sc.render.resolution_x, sc.render.resolution_y = cv["width"], cv["height"]
    sc.render.resolution_percentage = 100
    sc.render.fps = cv["fps"]
    sc.frame_start, sc.frame_end = 1, job["frames"]
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.image_settings.color_depth = "8"
    sc.render.film_transparent = r["transparent"]
    sc.view_settings.view_transform = "Khronos PBR Neutral"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = r["exposure"]
    sc.render.use_motion_blur = r["shutter"] > 0
    sc.render.motion_blur_shutter = r["shutter"]
    if engine == "eevee":
        sc.render.engine = "BLENDER_EEVEE"
        ee = sc.eevee
        ee.taa_render_samples = r["samples"]
        ee.use_raytracing = True
        ee.use_shadows = True
        ee.shadow_ray_count = 2
        ee.motion_blur_steps = r["motionBlurSamples"]
        return
    sc.render.engine = "CYCLES"
    cy = sc.cycles
    cy.device = "CPU"
    cy.samples = r["samples"]
    cy.use_denoising = r["denoise"] and arg("--denoise", "1") == "1"
    cy.denoiser = "OPENIMAGEDENOISE"
    cy.seed = shot["seed"]
    cy.use_animated_seed = False
    cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces = 4, 2, 3
    cy.transmission_bounces = cy.volume_bounces = 0
    cy.use_adaptive_sampling = True
    cy.adaptive_threshold = 0.02
    cy.use_light_tree = True
    cy.sample_clamp_indirect = 8.0
    cy.blur_glossy = 0.2
    sc.render.filter_size = 1.5
    sc.render.use_persistent_data = True
    sc.render.threads_mode = "FIXED"
    sc.render.threads = int(arg("--threads", "4"))


def main():
    job = json.load(open(sys.argv[sys.argv.index("--") + 1]))
    out = sys.argv[sys.argv.index("--") + 2]
    os.makedirs(out, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.unit_settings.scale_length = 0.01
    sc.render.fps = job["shot"]["canvas"]["fps"]
    tex = job.get("textureDir", ".")
    bodies, objs = scene_build.add_objects(job, tex)
    surface = scene_build.add_surface(job["shot"], tex)
    walls = scene_build.add_walls(job["shot"])
    backdrop = scene_build.add_backdrop(job)
    if surface is not None and backdrop is not None \
            and not job["backdrop"]["unlit"]:
        surface.hide_render = True
    scene_build.add_env(job["environment"])
    camera_lights.add_camera(job, sc.render.fps)
    camera_lights.add_lights(job)
    t0 = time.time()
    by_name = {o.name: o for obs in bodies.values() for o in obs}
    if arg("--tracks"):
        rows = json.load(open(arg("--tracks")))
    else:
        dyn, track = sim.simulate(job, bodies, surface, objs, walls)
        rows = sim.rows_yup(dyn, track)
        bpy.ops.rigidbody.world_remove()
    sim_s = time.time() - t0
    with open(os.path.join(out, "trajectory.json"), "w") as fh:
        json.dump(rows, fh)
    sim.key_tracks({**rows, **job["kinematic"]}, by_name)
    configure(job, arg("--engine", "cycles"))
    info = {"simSeconds": round(sim_s, 2), "frames": []}
    if "--no-render" not in sys.argv:
        a, b = (int(v) for v in arg(
            "--frames", "1:%d" % job["frames"]).split(":"))
        if arg("--samples"):
            sc.cycles.samples = int(arg("--samples"))
        step = int(arg("--step", "1"))
        for f in range(a, b + 1, step):
            sc.frame_set(f)
            sc.render.filepath = os.path.join(out, "frame_%04d.png" % f)
            t = time.time()
            bpy.ops.render.render(write_still=True)
            info["frames"].append([f, round(time.time() - t, 2)])
            print("frame", f, info["frames"][-1][1], flush=True)
    with open(os.path.join(out, "timing.json"), "w") as fh:
        json.dump(info, fh)


main()
