"""Recovers transparency: a graphic rendered over black (B = c * a) and
over a grey plate of level g = 0.4 (W = c * a + g * (1 - a)) gives
a = 1 - (W - B) / g and c = B / a. (The studio refuses text on white.)

Usage: python -I matte.py -- black.mp4 white.mp4 outdir width height
Writes outdir/%05d.png (straight alpha). Needs numpy and ffmpeg.
"""
import subprocess
import sys

import numpy as np

G = 0x66 / 255.0


def _frames(path, w, h):
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-f", "rawvideo",
           "-pix_fmt", "rgb24", "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    n = w * h * 3
    while True:
        b = p.stdout.read(n)
        if len(b) < n:
            break
        yield np.frombuffer(b, np.uint8).reshape(h, w, 3) / 255.0
    p.wait(timeout=600)


def main():
    black, white, out, w, h = sys.argv[sys.argv.index("--") + 1:][:5]
    w, h = int(w), int(h)
    enc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt",
         "rgba", "-s", "%dx%d" % (w, h), "-framerate", "30", "-i", "-",
         "-start_number", "1", out + "/%05d.png"], stdin=subprocess.PIPE)
    for b, wh in zip(_frames(black, w, h), _frames(white, w, h)):
        a = np.clip(1.0 - (wh - b).mean(axis=2) / G, 0.0, 1.0)
        c = np.clip(b / np.maximum(a, 1e-4)[..., None], 0.0, 1.0)
        rgba = np.dstack([c, a]) * 255.0 + 0.5
        enc.stdin.write(rgba.astype(np.uint8).tobytes())
    enc.stdin.close()
    enc.wait(timeout=600)


main()
