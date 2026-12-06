# Picture measures from the exported file. Usage: measure_pic.py <en|ar>
import json, subprocess, sys, numpy as np
from PIL import Image

lang = sys.argv[1]
SRC = f"out/rimal-reel-{lang}-master.mp4"
W, H, N = 1080, 1920, 450
SCENES = [
    ("S1", 0, 75),
    ("S2", 75, 150),
    ("S3", 150, 225),
    ("S4", 225, 300),
    ("S5", 300, 450),
]
# Declared holds (frames, inclusive start, exclusive end) with ambient motion.
HOLDS = [
    ("S1 hook", 12, 75),
    ("S2 day 2", 131, 150),
    ("S3 days 3 to 5", 200, 225),
    ("S4 door", 250, 315),
    ("S5 card", 340, 450),
]
SAMPLE = [
    0,
    37,
    74,
    75,
    112,
    149,
    150,
    187,
    224,
    225,
    270,
    314,
    315,
    340,
    380,
    449,
]


def lum_rgb(a):  # a: float 0..1 rgb -> relative luminance
    c = np.where(a <= 0.03928, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    return c[..., 0] * 0.2126 + c[..., 1] * 0.7152 + c[..., 2] * 0.0722


cmd = [
    "ffmpeg",
    "-v",
    "error",
    "-i",
    SRC,
    "-f",
    "rawvideo",
    "-pix_fmt",
    "rgb24",
    "-",
]
p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
prev = None
d, L, frames = [], [], {}
for n in range(N):
    buf = p.stdout.read(W * H * 3)
    if len(buf) < W * H * 3:
        break
    a = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
    g = (a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114).astype(
        np.float32
    )
    if prev is not None:
        d.append(float(np.abs(g - prev).mean() / 255))
    prev = g
    L.append(float(lum_rgb(a[::8, ::8].astype(np.float32) / 255).mean()))
    if n in SAMPLE:
        frames[n] = a.copy()
d = np.array(d)


def empty_bands(a):
    q = (a // 8).reshape(-1, 3)
    key = q[:, 0].astype(int) * 1024 + q[:, 1] * 32 + q[:, 2]
    mode = np.bincount(key).argmax()
    ground = np.array([mode // 1024, (mode // 32) % 32, mode % 32]) * 8 + 4
    diff = np.abs(a.astype(int) - ground).max(axis=2) > 7.65
    shares = [float(diff[i * 192 : (i + 1) * 192].mean()) for i in range(10)]
    strict = []
    for i in range(10):
        b = a[i * 192 : (i + 1) * 192].reshape(-1, 3).astype(int)
        med = np.median(b, axis=0)
        strict.append(float((np.abs(b - med).max(axis=1) > 7.65).mean()))
    return shares, strict, diff, ground


out = {"lang": lang, "frames": {}}
for n in sorted(frames):
    a = frames[n]
    shares, strict, diff, ground = empty_bands(a)
    e = [s < 0.03 for s in shares]
    es = [s < 0.03 for s in strict]
    adj = any(e[i] and e[i + 1] for i in range(9))
    adjs = any(es[i] and es[i + 1] for i in range(9))
    y = (0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]) / 255
    lumi = lum_rgb(a.astype(np.float32) / 255)
    bins = np.histogram(
        (0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]) / 256,
        bins=16,
        range=(0, 1),
    )[0] / (W * H)
    wgt = np.abs(a.astype(int) - ground).sum(axis=2).astype(float)
    cy = float((wgt.sum(axis=1) * np.arange(H)).sum() / wgt.sum() / H)
    cx = float((wgt.sum(axis=0) * np.arange(W)).sum() / wgt.sum() / W)
    bot = lumi[1536:]
    out["frames"][n] = dict(
        content_share_bands=[round(s, 3) for s in shares],
        strict_band_shares=[round(s, 3) for s in strict],
        empty_bands_written_test=int(sum(e)),
        adjacent_empty_written=adj,
        empty_bands_strict=int(sum(es)),
        adjacent_empty_strict=adjs,
        tone_bins_ge_1pct=int((bins >= 0.01).sum()),
        ink_centre_y=round(cy, 3),
        ink_centre_x=round(cx, 3),
        bottom_band_lum_mean=round(float(bot.mean()), 3),
        bottom_band_lum_p95=round(float(np.percentile(bot, 95)), 3),
    )
    Image.fromarray(a).save(f"work/frame-{lang}-{n:03d}.png")

out["d_series"] = [round(x, 5) for x in d]
out["luminance_series"] = [round(x, 4) for x in L]
# Cuts: spikes in d above 4x the median of its neighbours.
med = np.median(d)
cuts = [int(i + 1) for i in range(len(d)) if d[i] > max(0.08, 8 * med)]
out["cuts_found"] = cuts
holds = {}
for name, a0, a1 in HOLDS:
    s = d[a0 : a1 - 1]
    holds[name] = dict(
        frames=[a0, a1],
        min_d=round(float(s.min()), 5),
        median_d=round(float(np.median(s)), 5),
        max_d=round(float(s.max()), 5),
        static_run_max=(
            int(
                max(
                    len(r)
                    for r in np.split(
                        np.arange(len(s)), np.where(s >= 0.0005)[0]
                    )
                )
            )
            if (s < 0.0005).any()
            else 0
        ),
    )
out["holds"] = holds
# Flashes: pairs of opposing luminance changes >= 0.1 where darker < 0.8.
Ls = np.array(L)
steps = []
for i in range(1, len(Ls)):
    dv = Ls[i] - Ls[i - 1]
    if abs(dv) >= 0.1 and min(Ls[i], Ls[i - 1]) < 0.8:
        steps.append((i, 1 if dv > 0 else -1))
fl = 0
worst = 0
for i, (f, s) in enumerate(steps):
    win = [x for x in steps if f <= x[0] < f + 30]
    ops = sum(1 for k in range(1, len(win)) if win[k][1] != win[k - 1][1])
    worst = max(worst, (ops + 1) // 2)
out["flash"] = dict(
    large_steps=steps,
    worst_flashes_in_any_second=worst,
    max_L_step=round(float(np.abs(np.diff(Ls)).max()), 3),
)
json.dump(out, open(f"work/m-pic-{lang}.json", "w"))
print(lang, "cuts", cuts, "flash", out["flash"]["worst_flashes_in_any_second"])
for n in sorted(frames):
    f = out["frames"][n]
    print(
        n,
        f["empty_bands_written_test"],
        f["empty_bands_strict"],
        f["tone_bins_ge_1pct"],
        f["ink_centre_y"],
        f["bottom_band_lum_mean"],
    )
for k, v in holds.items():
    print(k, v)
