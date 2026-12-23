"""Film: frames out of ffmpeg, a matte for each, steadied in time."""
import glob
import json
import os
import subprocess
import time
import numpy as np
from PIL import Image
from matte_core import cut, raw_alpha, refine

# the longest one FFmpeg run may take: the job itself is held to 20 min
LIMIT_S = 1200


def decode(video, work, fps=0, long_side=0):
    os.makedirs(work, exist_ok=True)
    vf = []
    if fps:
        vf.append(f"fps={fps}")
    if long_side:
        vf.append(f"scale='if(gt(iw,ih),{long_side},-2)':"
                  f"'if(gt(iw,ih),-2,{long_side})'")
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", video]
    if vf:
        cmd += ["-vf", ",".join(vf)]
    subprocess.run(cmd + [os.path.join(work, "f%05d.png")], check=True,
                   timeout=LIMIT_S)
    return sorted(glob.glob(os.path.join(work, "f*.png")))


def steady(alpha, prev, rgb, prev_rgb, keep=0.5, sigma=0.04):
    """Blends with the last frame where the picture hardly moved, so
    the edge does not flicker; moving pixels use the new frame."""
    if prev is None:
        return alpha
    d = np.abs(rgb.astype(np.float32) - prev_rgb.astype(np.float32))
    w = keep * np.exp(-(d.mean(-1) / 255) / sigma)
    return alpha * (1 - w) + prev * w


def run(sess, video, out, fps=0, long_side=0, keep=0.5, on=None):
    frames = decode(video, os.path.join(out, "src"), fps, long_side)
    os.makedirs(os.path.join(out, "cut"), exist_ok=True)
    prev = prev_rgb = None
    secs = []
    for i, p in enumerate(frames):
        t0 = time.time()
        rgb = np.asarray(Image.open(p).convert("RGB"))
        a = steady(raw_alpha(sess, rgb), prev, rgb, prev_rgb, keep)
        prev, prev_rgb = a, rgb
        a = refine(rgb, a)
        name = os.path.basename(p)
        Image.fromarray(cut(rgb, a)).save(
            os.path.join(out, "cut", name))
        secs.append(round(time.time() - t0, 2))
        if on:
            on(i + 1, len(frames))
    return {"frames": len(frames), "seconds_per_frame": secs,
            "dir": os.path.join(out, "cut")}


def encode(out, fps, dest):
    """ProRes 4444 with alpha, for the edit package to lay down."""
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate",
                    str(fps), "-i", os.path.join(out, "cut", "f%05d.png"),
                    "-c:v", "prores_ks", "-profile:v", "4444",
                    "-pix_fmt", "yuva444p10le", dest], check=True,
                   timeout=LIMIT_S)
    return dest


def probe_fps(video):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams",
                        "v:0", "-show_entries", "stream=r_frame_rate",
                        "-of", "json", video], capture_output=True,
                       text=True, check=True, timeout=120)
    n, d = json.loads(r.stdout)["streams"][0]["r_frame_rate"].split("/")
    return float(n) / float(d or 1)
