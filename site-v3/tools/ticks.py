"""Draws a lost check mark back into a finished picture without a model
call, in the picture's own yellow, at the place the clay gives it.
python3 tools/ticks.py <clay-width> <finished.png> <out.png>
"dx,dy;..." in clay pixels (centres of the lost marks)."""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

cw, fin_p, out_p, spec = sys.argv[1:5]
fin = Image.open(fin_p).convert("RGB")
k = fin.width / int(cw)
a = np.array(fin).astype("float64")
bright = (a[..., 0] > 215) & (a[..., 1] > 185) & (a[..., 2] < 130)
YEL = tuple(int(v) for v in np.median(a[bright], axis=0))
S = 4  # supersampling
size = int(60 * k)
for c in spec.split(";"):
    dx, dy = (int(v) for v in c.split(","))
    big = Image.new("L", (size * S, size * S), 0)
    d = ImageDraw.Draw(big)
    m = size * S / 2
    u = k * S * 1.15
    pts = [(m - 8 * u, m + 0 * u), (m - 3 * u, m + 6 * u),
           (m + 9 * u, m - 8 * u)]
    d.line(pts, fill=255, width=int(3.2 * u), joint="curve")
    for p in (pts[0], pts[2]):
        r = 1.6 * u
        d.ellipse((p[0] - r, p[1] - r, p[0] + r, p[1] + r), fill=255)
    mask = big.resize((size, size), Image.LANCZOS)
    glow = mask.filter(ImageFilter.GaussianBlur(3 * k)).point(
        lambda v: int(v * 0.5))
    x0, y0 = int(dx * k - size / 2), int(dy * k - size / 2)
    for layer in (glow, mask):
        fin.paste(Image.new("RGB", (size, size), YEL), (x0, y0), layer)
fin.save(out_p)
