# Rewrites the glyph table at the top of src/font.ts from JetBrains Mono
# Medium (SIL OFL 1.1): 95 ASCII glyphs, 8x14, four-bit coverage.
# Usage: python3 scripts/gen-font.py > /tmp/rows.txt (rows only; the
# functions under the table in src/font.ts are written by hand).
from PIL import Image, ImageDraw, ImageFont

W, H = 8, 14
FONT = '/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Medium.ttf'
f = ImageFont.truetype(FONT, 13)
for c in range(32, 127):
    im = Image.new('L', (W, H), 0)
    ImageDraw.Draw(im).text((0, -1), chr(c), font=f, fill=255)
    hx = ''.join('%x' % (v >> 4) for v in im.tobytes())
    print("  ['%s',\n   '%s']," % (hx[:56], hx[56:]))
