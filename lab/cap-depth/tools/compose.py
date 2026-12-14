"""Grade and haze the raw Blender plates, write web-ready WebP files.

In:  art/_raw/{sky,mount,far,mid,near,fore}.png   (git-ignored)
Out: public/art/<name>.webp, public/art/full.webp, public/art/crop-*.webp
Run: python3 tools/compose.py
"""
from pathlib import Path

import numpy as np
from PIL import Image

RAW = Path("art/_raw")
OUT = Path("public/art")
ORDER = ["sky", "mount", "far", "mid", "near", "fore"]
HAZE = {"mount": 0.62, "far": 0.42, "mid": 0.22, "near": 0.08, "fore": 0.0}
HAZE_RGB = np.array([0.93, 0.70, 0.55])
WARM = np.array([1.10, 0.98, 0.82])


def load(name):
    return np.asarray(Image.open(RAW / f"{name}.png").convert("RGBA"),
                      dtype=np.float32) / 255.0


def grade(rgb):
    """Warm, slightly contrasty golden-hour grade."""
    out = rgb * WARM
    out = np.clip((out - 0.5) * 1.08 + 0.5, 0, 1)
    return out


def haze(rgb, amount, height):
    """Atmospheric perspective: fade toward the horizon colour.

    Stronger near the horizon line (v ~ 0.35) than at the frame edges.
    """
    v = np.linspace(0, 1, height)[:, None, None]
    fall = np.clip(1.0 - np.abs(v - 0.38) * 1.6, 0.35, 1.0)
    k = amount * fall
    return rgb * (1 - k) + HAZE_RGB * k


def sky_grade(rgb):
    h = rgb.shape[0]
    v = np.linspace(0, 1, h)[:, None, None]
    horizon = np.exp(-((v - 0.36) ** 2) / 0.018)
    top = np.array([0.30, 0.34, 0.55])
    out = grade(rgb)
    out = out * (1 - 0.35 * (1 - v) ** 2) + top * 0.35 * (1 - v) ** 2
    return out * (1 - horizon * 0.35) + HAZE_RGB * horizon * 0.35


def save(arr, path, alpha=True):
    arr = arr if alpha else arr[..., :3]
    img = Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8))
    img.save(path, "WEBP", quality=88, method=6)
    print(path, path.stat().st_size // 1024, "KB")


# Card crops: centre x, centre y, height in a 1920x1080 frame (4:5).
CROPS = [(520, 640, 900), (1000, 330, 560), (1350, 800, 760),
         (1500, 420, 640)]


def crops(full):
    img = Image.fromarray((np.clip(full, 0, 1) * 255).astype(np.uint8))
    for i, (cx, cy, h) in enumerate(CROPS, 1):
        w = int(h * 0.8)
        x0 = int(np.clip(cx - w / 2, 0, 1920 - w))
        y0 = int(np.clip(cy - h / 2, 0, 1080 - h))
        tile = img.crop((x0, y0, x0 + w, y0 + h)).resize((640, 800))
        path = OUT / f"card-{i}.webp"
        tile.save(path, "WEBP", quality=86, method=6)
        print(path, path.stat().st_size // 1024, "KB")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    layers = {}
    for name in ORDER:
        px = load(name)
        a = px[..., 3:4]
        if name == "sky":
            rgb = sky_grade(px[..., :3])
        else:
            rgb = haze(grade(px[..., :3]), HAZE[name], px.shape[0])
        layers[name] = np.concatenate([rgb, a], 2)
        save(layers[name], OUT / f"{name}.webp", alpha=name != "sky")
    full = layers["sky"][..., :3]
    for name in ORDER[1:]:
        a = layers[name][..., 3:4]
        full = layers[name][..., :3] * a + full * (1 - a)
    save(np.concatenate([full, np.ones_like(full[..., :1])], 2),
         OUT / "full.webp")
    crops(full)


if __name__ == "__main__":
    main()
