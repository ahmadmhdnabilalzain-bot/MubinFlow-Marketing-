"""Self-made textures (CC0): label, app screen, fabric weave.
Run: python3 textures.py   (needs Pillow and numpy only)."""
import math
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
TEX = os.path.join(os.path.dirname(HERE), "textures")
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else SANS, size)


def label(path, w=1024, h=940):
    """Printed paper label: fictional 'Dune Spring' still water."""
    im = Image.new("RGB", (w, h), (244, 238, 226))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, w, 70], fill=(18, 78, 84))
    d.rectangle([0, h - 70, w, h], fill=(18, 78, 84))
    for i in range(5):  # dune line art
        pts = [(x, 520 + i * 22 + 40 * math.sin(x / 120 + i))
               for x in range(0, w, 8)]
        d.line(pts, fill=(196, 150, 96), width=3)
    d.text((w // 2, 250), "DUNE", font=font(150, True),
           fill=(18, 78, 84), anchor="mm")
    d.text((w // 2, 380), "SPRING", font=font(110, True),
           fill=(18, 78, 84), anchor="mm")
    d.text((w // 2, 450), "NATURAL STILL WATER", font=font(40),
           fill=(70, 70, 66), anchor="mm")
    d.text((w // 2, 820), "500 ml  ·  Bottled at source", font=font(38),
           fill=(70, 70, 66), anchor="mm")
    im.save(os.path.join(TEX, "label.png"))


def row(d, y, title, sub, amount, up):
    d.rounded_rectangle([40, y, 545, y + 86], 22, fill=(28, 33, 46))
    d.ellipse([58, y + 21, 102, y + 65], fill=(40, 190, 160) if up
              else (90, 110, 250))
    d.text((118, y + 24), title, font=font(21, True), fill=(235, 238, 245))
    d.text((118, y + 54), sub, font=font(16), fill=(130, 140, 160))
    d.text((528, y + 43), amount, font=font(21, True), anchor="rm",
           fill=(40, 210, 170) if up else (220, 224, 235))


def screen(path, w=585, h=1266):
    """A real-looking dark app screen for the emissive map."""
    im = Image.new("RGB", (w, h), (11, 14, 22))
    d = ImageDraw.Draw(im)
    d.text((48, 40), "9:41", font=font(22, True), fill=(235, 238, 245))
    d.text((40, 120), "Good evening", font=font(20), fill=(130, 140, 160))
    d.text((40, 150), "Dubai studio", font=font(40, True),
           fill=(240, 243, 250))
    d.rounded_rectangle([40, 230, 545, 520], 30, fill=(36, 56, 255))
    d.text((70, 262), "This month", font=font(18), fill=(200, 210, 255))
    d.text((70, 292), "AED 48,260", font=font(44, True), fill=(255, 255, 255))
    pts = [(70 + i * 38, 480 - 60 * abs(math.sin(i * 0.6)) - i * 4)
           for i in range(12)]
    d.line(pts, fill=(255, 255, 255), width=5, joint="curve")
    d.text((40, 560), "Recent", font=font(24, True), fill=(235, 238, 245))
    items = [("Studio rent", "Today", "- AED 4,200", False),
             ("Client payment", "Yesterday", "+ AED 9,800", True),
             ("Print and signage", "Mon", "- AED 1,150", False),
             ("Retainer", "Sun", "+ AED 6,400", True)]
    for i, it in enumerate(items):
        row(d, 610 + i * 104, *it)
    d.rounded_rectangle([w // 2 - 70, h - 34, w // 2 + 70, h - 28], 3,
                        fill=(235, 238, 245))
    im.save(path or os.path.join(TEX, "screen.png"))


def weave(size=512, cells=48):
    """Tileable linen weave: base colour and tangent-space normal."""
    y, x = np.mgrid[0:size, 0:size] / size * cells * 2 * math.pi
    h = (np.sin(x) * np.sin(y) * 0.5 + 0.5) * 0.7
    h += np.random.default_rng(3).normal(0, 0.05, h.shape)
    gy, gx = np.gradient(h)
    n = np.dstack([-gx * 6, -gy * 6, np.ones_like(h)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    rgb = ((n * 0.5 + 0.5) * 255).astype(np.uint8)
    Image.fromarray(rgb).save(os.path.join(TEX, "weave_n.png"))
    base = np.array([238, 192, 128]) * (0.86 + 0.14 * h[..., None])
    Image.fromarray(base.astype(np.uint8)).save(
        os.path.join(TEX, "weave_c.png"))


if __name__ == "__main__":
    os.makedirs(TEX, exist_ok=True)
    label(None)
    screen(None)
    weave()
    print("textures written to", TEX)
