# An Arabic title as a transparent picture: text, font, out, size.
# Pillow with raqm shapes the letters and sets the direction.
import sys

from PIL import Image, ImageDraw, ImageFont, features

if not features.check("raqm"):
    raise SystemExit("Pillow without raqm cannot shape Arabic")
text, font, out, px = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
f = ImageFont.truetype(font, px, layout_engine=ImageFont.Layout.RAQM)
box = f.getbbox(text, direction="rtl", language="ar")
w, h = box[2] - box[0] + 2 * px // 4, box[3] - box[1] + px // 2
im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
# A soft light plate keeps the title legible over any picture behind it.
ImageDraw.Draw(im).rounded_rectangle((0, 0, w - 1, h - 1), px // 6,
                                     fill=(246, 240, 228, 205))
ImageDraw.Draw(im).text((px // 4 - box[0], px // 4 - box[1]), text, font=f,
                        fill=(18, 30, 58, 255), direction="rtl",
                        language="ar")
im.save(out)
print(w, h)
