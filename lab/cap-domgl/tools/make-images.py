"""Self-made demo images (CC0): layered dune and haze gradients."""
import numpy as np
from PIL import Image

W, H = 960, 1200
PALETTES = [
    ((250, 214, 165), (214, 106, 79), (60, 42, 77)),
    ((196, 226, 232), (62, 126, 148), (14, 38, 64)),
    ((246, 232, 206), (190, 150, 96), (74, 52, 38)),
    ((232, 200, 214), (140, 84, 130), (32, 24, 64)),
    ((214, 236, 214), (92, 150, 110), (20, 52, 52)),
    ((252, 226, 190), (232, 148, 66), (92, 34, 40)),
    ((206, 214, 240), (96, 104, 190), (22, 22, 70)),
    ((240, 240, 226), (150, 160, 140), (40, 52, 52)),
]


def ramp(t, a, b, c):
    t = t[..., None]
    lo = a + (b - a) * np.clip(t * 2, 0, 1)
    return lo + (c - b) * np.clip(t * 2 - 1, 0, 1)


def make(i, pal):
    rng = np.random.default_rng(100 + i)
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    u, v = x / W, y / H
    img = ramp(v * 0.6, *[np.array(c, np.float32) for c in pal])
    for k in range(5):
        ph = rng.uniform(0, 6.28)
        crest = 0.35 + k * 0.13 + 0.05 * np.sin(u * (3 + k) * 3 + ph)
        mask = np.clip((v - crest) * 40, 0, 1)[..., None]
        shade = np.array(pal[2], np.float32) * (0.25 + k * 0.12)
        img = img * (1 - mask * 0.55) + shade * mask * 0.55
    # fine sand ripples that follow each slope, plus a haze band
    ripple = np.sin((v * 260 + 14 * np.sin(u * 9 + i)) * 1.0)
    img += (ripple * 2.5)[..., None] * (v > 0.4)[..., None]
    img += (np.exp(-((v - 0.42) ** 2) * 160) * 38)[..., None]
    sun = np.exp(-(((u - 0.62) ** 2) * 18 + ((v - 0.3) ** 2) * 30))
    img += sun[..., None] * 70
    img += rng.normal(0, 3, img.shape)
    out = np.clip(img, 0, 255).astype(np.uint8)
    Image.fromarray(out).save(f"public/img/dune-{i + 1:02d}.jpg", quality=84)


for i, p in enumerate(PALETTES):
    make(i, p)
