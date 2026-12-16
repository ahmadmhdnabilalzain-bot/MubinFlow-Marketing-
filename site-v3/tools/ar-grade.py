"""Free repair of the Arabic wide hero: navy grade, divider, streaks."""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
a = np.array(im).astype(float)
h, w, _ = a.shape


def feather(x0, y0, x1, y1, r):
    m = Image.new("L", (w, h), 0)
    m.paste(255, (x0, y0, x1, y1))
    m = m.filter(ImageFilter.GaussianBlur(r))
    return (np.array(m).astype(float) / 255)[..., None]


# divider: rebuild columns from neighbours inside the chart window
for x in range(520, 530):
    t = (x - 518) / 14
    a[500:810, x] = a[500:810, 518] * (1 - t) + a[500:810, 532] * t
# grade the chart window toward English navy
gain = np.array([0.62, 0.70, 0.95])
g = np.clip(a * gain, 0, 255)
m = feather(342, 488, 838, 818, 6)
a = a * (1 - m) + g * m
# floor streaks: blur horizontally and vertically, feathered
blur = np.array(im.filter(ImageFilter.GaussianBlur(40))).astype(float)
m2 = feather(1000, 960, 1280, 1420, 40)
a = a * (1 - m2) + blur * m2
Image.fromarray(np.clip(a, 0, 255).astype("uint8")).save(out)
