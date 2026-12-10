# Stand-in "photograph": a glass bottle with a metal cap and loose fibres
# on a textured surface. Built here; no client material. Writes the
# picture and its true alpha.
import numpy as np, sys
from PIL import Image, ImageDraw, ImageFilter
rng = np.random.default_rng(7)
W, H = 1200, 1500
yy, xx = np.mgrid[0:H, 0:W]
bg = np.zeros((H, W, 3), np.float32)
bg[..., 0] = 150 + 60 * (yy / H) + 12 * np.sin(xx / 40.0)
bg[..., 1] = 118 + 50 * (yy / H) + 10 * np.sin(xx / 33.0 + 1)
bg[..., 2] = 92 + 40 * (yy / H)
bg += rng.normal(0, 7, bg.shape)
bgi = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8)).filter(
    ImageFilter.GaussianBlur(2.2))
bgn = np.asarray(bgi, np.float32)
# true layers: alpha and colour for each part
def mask(draw_fn, blur=1.2):
    m = Image.new("L", (W, H), 0); draw_fn(ImageDraw.Draw(m))
    return np.asarray(m.filter(ImageFilter.GaussianBlur(blur)),
                      np.float32) / 255
body = mask(lambda d: d.rounded_rectangle([380, 560, 820, 1260], 90,
                                          fill=255))
neck = mask(lambda d: d.rectangle([540, 430, 660, 580], fill=255))
cap = mask(lambda d: d.rounded_rectangle([510, 250, 690, 440], 30,
                                         fill=255))
fibres = Image.new("L", (W, H), 0); fd = ImageDraw.Draw(fibres)
for _ in range(70):
    x0, y0 = rng.uniform(560, 640), 250
    pts = [(x0, y0)]
    for k in range(1, 9):
        pts.append((pts[-1][0] + rng.normal(0, 9) + (k * 2.2) *
                    (1 if x0 > 600 else -1) * 0.5,
                    pts[-1][1] - rng.uniform(14, 26)))
    fd.line(pts, fill=int(rng.uniform(110, 200)), width=2)
fib = np.asarray(fibres.filter(ImageFilter.GaussianBlur(0.8)),
                 np.float32) / 255
# colours
glass_a = np.clip(0.30 * body + 0.35 * np.clip(
    np.abs(np.gradient(body, axis=1)) * 40, 0, 1), 0, 1) * body
glass_a = np.maximum(glass_a, body * 0.28)
cap_col = np.stack([200 + 40 * np.sin(xx / 14.0)] * 3, -1)
liquid = np.stack([200 * np.ones_like(xx), 140 * np.ones_like(xx),
                   60 * np.ones_like(xx)], -1).astype(np.float32)
inner = mask(lambda d: d.rounded_rectangle([410, 700, 790, 1230], 70,
                                           fill=255), 3) * body
alpha = np.maximum.reduce([cap, neck * 0.55, glass_a, inner * 0.85,
                           fib * 0.8]).astype(np.float32)
alpha = np.clip(alpha, 0, 1)
img = bgn.copy()
def over(c, a): 
    global img
    img = img * (1 - a[..., None]) + c * a[..., None]
over(np.stack([225, 225, 235], -1) * np.ones((H, W, 1)), neck * 0.55)
over(np.stack([215, 232, 240], -1) * np.ones((H, W, 1)), glass_a)
over(liquid, inner * 0.85)
spec = mask(lambda d: d.rounded_rectangle([420, 600, 450, 1200], 14,
                                          fill=255), 4)
over(np.full((H, W, 3), 255.0), spec * 0.8)
over(cap_col, cap)
over(np.full((H, W, 3), 60.0), fib * 0.8)
img += rng.normal(0, 3, img.shape)
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save("stand.jpg",
                                                            quality=93)
Image.fromarray((alpha * 255).astype(np.uint8)).save("stand_true.png")
print("ok")
