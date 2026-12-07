"""Finishes a film in Blender without a screen: reads a job file (see
packages/edit/src/blender-job.ts) and renders the film or stills.

Usage: python -I finish.py -- job.json
"""
import json
import sys
import time
import warnings

import bpy

warnings.simplefilter("ignore")
sys.path.insert(0, __file__.rsplit("/", 1)[0])

import clips  # noqa: E402
import grade_nodes  # noqa: E402
import joins  # noqa: E402
import layers  # noqa: E402
import sound  # noqa: E402


def setup(job):
    s = bpy.context.scene
    r = s.render
    c = job["canvas"]
    r.resolution_x, r.resolution_y = c["width"], c["height"]
    r.resolution_percentage = 100
    r.fps, r.fps_base = c["fps"], 1.0
    s.frame_start, s.frame_end = 1, job["frames"]
    s.view_settings.view_transform = "Standard"
    s.view_settings.look = "None"
    s.display_settings.display_device = "sRGB"
    r.compositor_device = job["device"]["compositor"]
    r.use_sequencer = True
    s.sequence_editor_create()
    return s


def build(job, s):
    st = s.sequence_editor.strips
    placed = []
    for i, c in enumerate(job["clips"]):
        base = 1 + (i % 2) * 2
        src, top = clips.make_clip(job, st, c, base)
        if c["grade"]:
            grade_nodes.attach(src, grade_nodes.grade_group(
                "g-" + c["id"], c["grade"]))
        placed.append((c, top))
    joins.make_joins(job, st, placed)
    film = job["film"]
    if film["grade"] or film["look"]:
        adj = st.new_effect("film-grade", "ADJUSTMENT", 10,
                            frame_start=1, length=job["frames"])
        grade_nodes.attach(adj, grade_nodes.grade_group(
            "film", film["grade"], film["look"]))
    layers.make_layers(job, st)
    sound.make_sound(job, st)


def export(job, s):
    r = s.render
    e = job["export"]
    r.image_settings.media_type = "VIDEO"
    r.image_settings.file_format = "FFMPEG"
    f = r.ffmpeg
    f.format, f.codec = e["container"], e["codec"]
    if e.get("videoKbps"):
        f.constant_rate_factor = "NONE"
        f.video_bitrate = int(e["videoKbps"])
    else:
        f.constant_rate_factor = e["quality"]
    f.ffmpeg_preset = e["preset"]
    f.gopsize = e["gop"]
    f.audio_codec, f.audio_bitrate = e["audioCodec"], e["audioBitrate"]
    f.audio_mixrate = 48000
    f.audio_channels = "STEREO"
    r.filepath = job["out"]


def stills(job, s):
    r = s.render
    r.image_settings.media_type = "IMAGE"
    r.image_settings.file_format = "PNG"
    for f in job["stills"]:
        s.frame_set(f)
        r.filepath = "%s/still-%05d.png" % (job["outDir"], f)
        bpy.ops.render.render(write_still=True)


def device_report(job):
    return {"compositor": job["device"]["compositor"],
            "gpus": job["device"]["gpus"],
            "sequencer": "CPU (Blender's sequencer renders on the CPU)"}


def main():
    job = json.load(open(sys.argv[sys.argv.index("--") + 1]))
    t0 = time.time()
    s = setup(job)
    build(job, s)
    if job["stills"]:
        stills(job, s)
    else:
        export(job, s)
        bpy.ops.render.render(animation=True)
    rep = {"blender": bpy.app.version_string,
           "device": device_report(job),
           "seconds": round(time.time() - t0, 2),
           "frames": job["frames"]}
    json.dump(rep, open(job["outDir"] + "/report.json", "w"))


main()
