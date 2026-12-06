# Sixteen frames, labelled with timecode, one language each.
import json, sys
from PIL import Image, ImageDraw, ImageFont

LANG = sys.argv[1] if len(sys.argv) > 1 else "en"
FR = [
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
try:
    font = ImageFont.truetype(
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 30
    )
except Exception:
    font = ImageFont.load_default()
CW, CH = 360, 640
sheet = Image.new("RGB", (CW * 8 + 9 * 8, (CH + 56) * 2 + 24), (24, 20, 18))
d = ImageDraw.Draw(sheet)
for i, n in enumerate(FR):
    im = Image.open(f"work/frame-{LANG}-{n:03d}.png").resize(
        (CW, CH), Image.LANCZOS
    )
    x = 8 + (i % 8) * (CW + 8)
    y = 8 + (i // 8) * (CH + 56 + 8)
    sheet.paste(im, (x, y + 52))
    s, f = divmod(n, 30)
    d.text(
        (x + 4, y + 8),
        f"f{n:03d}  {s:02d}:{f:02d}  {LANG}",
        fill=(245, 238, 227),
        font=font,
    )
sheet.save(f"work/contact-{LANG}.png")
print(sheet.size)
