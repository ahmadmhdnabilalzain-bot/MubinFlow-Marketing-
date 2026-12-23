"""A face clip whose mouth opens on a known pattern, and its sound.

The face is the portrait filed under lab/cap-map/video-a, cropped and
warped: the lower face is pushed down around the mouth and a dark
mouth interior is drawn in the gap. The sound is a voiced buzz whose
loudness follows the same pattern. Nothing is kept in the repository.
"""
import argparse
import pathlib
import subprocess
import sys

import cv2
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
import sync_check  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
PORTRAIT = ROOT / "lab" / "cap-map" / "video-a" / "portrait.png"
CROP = (560, 60, 400, 400)  # x, y, w, h around the face
SIZE = 480
FPS = 25
SECONDS = 5.0
RATE = 16000


def pattern(seed=7):
    """Mouth opening 0..1 per frame: uneven syllables, no period."""
    rng = np.random.default_rng(seed)
    n = int(SECONDS * FPS)
    out, t = np.zeros(n), 0
    while t < n:
        t += int(rng.integers(3, 8))
        width = int(rng.integers(2, 5))
        amp = rng.uniform(0.5, 1.0)
        for i in range(width):
            if t + i < n:
                out[t + i] = amp * np.sin(np.pi * (i + 1) / (width + 1))
        t += width
    return out


def mouth_geometry(img):
    lm = sync_check.load_landmarker(None)
    pts = sync_check.detect(lm, img, (0, 0, img.shape[1], img.shape[0]))
    lm.close()
    if pts is None:
        raise RuntimeError("no face in the portrait crop")
    cx, cy = (pts[13] + pts[14]) / 2
    return cx, cy, np.linalg.norm(pts[61] - pts[291])


def warp(img, geom, amount):
    cx, cy, mw = geom
    h, w = img.shape[:2]
    gap = amount * mw * 0.45
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    near = np.exp(-(((xs - cx) / (0.9 * mw)) ** 2)).astype(np.float32)
    ramp = np.clip((ys - cy) / (0.8 * mw), 0, 1)
    src = (ys - gap * near * ramp).astype(np.float32)
    out = cv2.remap(img, xs, src, cv2.INTER_LINEAR,
                    borderMode=cv2.BORDER_REPLICATE)
    if gap > 0.5:
        mask = np.zeros((h, w), np.float32)
        cv2.ellipse(mask, (int(cx), int(cy + gap / 2)),
                    (int(mw * 0.42), max(int(gap / 2), 1)), 0, 0, 360, 1, -1)
        mask = cv2.GaussianBlur(mask, (0, 0), 1.2)[..., None]
        dark = np.array([20, 10, 25], np.float32)
        out = (out * (1 - mask) + dark * mask).astype(np.uint8)
    return out


def sound(env, shift_ms=0):
    """A 140 Hz voiced buzz, loud where the mouth is open."""
    n = int(SECONDS * RATE)
    t = np.arange(n) / RATE
    gain = np.interp(t, (np.arange(len(env)) + 0.5) / FPS, env)
    buzz = sum(np.sin(2 * np.pi * 140 * k * t) / k for k in range(1, 12))
    y = 0.4 * gain * buzz / 2
    y = np.roll(y, int(shift_ms / 1000 * RATE))
    if shift_ms > 0:
        y[:int(shift_ms / 1000 * RATE)] = 0
    return (np.clip(y, -1, 1) * 32767).astype("<i2")


def make_talking(out, shift_ms=0, seed=7):
    """Write an MP4: the portrait mouth on a pattern, sound shifted by
    shift_ms (positive: the sound comes later than the mouth)."""
    x, y, w, h = CROP
    base = cv2.imread(str(PORTRAIT))[y:y + h, x:x + w]
    base = cv2.resize(base, (SIZE, SIZE), interpolation=cv2.INTER_CUBIC)
    geom = mouth_geometry(base)
    env = pattern(seed)
    out = pathlib.Path(out)
    raw = out.with_suffix(".raw")
    raw.write_bytes(b"".join(warp(base, geom, a).tobytes() for a in env))
    pcm = out.with_suffix(".pcm")
    pcm.write_bytes(sound(env, shift_ms).tobytes())
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo",
         "-pix_fmt", "bgr24", "-s", f"{SIZE}x{SIZE}", "-r", str(FPS),
         "-i", str(raw), "-f", "s16le", "-ar", str(RATE), "-ac", "1",
         "-i", str(pcm), "-pix_fmt", "yuv420p", "-c:v", "libx264",
         "-crf", "14", "-c:a", "aac", "-shortest", str(out)], check=True)
    raw.unlink()
    pcm.unlink()
    return out


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("out")
    a.add_argument("--shift-ms", type=float, default=0)
    a.add_argument("--seed", type=int, default=7)
    args = a.parse_args()
    make_talking(args.out, args.shift_ms, args.seed)
