# Builds the side-by-side pictures: our card page beside a crop of each
# rival's public product-page mockup (captured with tools/capture.mjs).
# Run from lab/w-card-redesign: python3 compose.py
from PIL import Image, ImageDraw, ImageFont
R = "rivals/"
CROPS = {
  "blinq": (R + "blinq_me_solutions_digital-business-card/sections/"
            "phone-01-hero.png", (0, 435, 390, 833), "blinq.me"),
  "hihello": (R + "www_hihello_com_digital-business-cards/sections/"
              "phone-02-hero.png", (0, 480, 390, 830), "hihello.com"),
  "popl": (R + "popl_co_pages_digital-business-card/sections/"
           "phone-06-band.png", (30, 270, 360, 560), "popl.co"),
}
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
def ours(name, lang, mode="light"):
    im = Image.open(f"shots/{name}-{lang}-{mode}.png").convert("RGB")
    return im.resize((390, round(im.height * 390 / im.width)))
def rival(key):
    path, box, _ = CROPS[key]
    return Image.open(path).convert("RGB").crop(box)
def panel(im, h, cap):
    p = Image.new("RGB", (390, h + 34), (236, 236, 236))
    p.paste(im, (0, 34 + (h - im.height) // 2))
    ImageDraw.Draw(p).text((10, 8), cap, fill=(30, 30, 30), font=F)
    return p
def pair(name, lang, key, out):
    a, b = ours(name, lang), rival(key)
    h = max(a.height, b.height)
    s = Image.new("RGB", (390 * 2 + 12, h + 34), "white")
    s.paste(panel(a, h, f"ours ({lang}) - for lead review"), (0, 0))
    s.paste(panel(b, h, f"{CROPS[key][2]} product-page mockup"), (402, 0))
    s.save(out)
for key in CROPS:
    for lang in ("en", "ar"):
        pair("contracting", lang, key, f"side-by-side/{key}-{lang}.png")
def sheet(modes, out, names=("contracting", "clinic", "cafe")):
    ims = [ours(n, l, m) for n in names for l in ("en", "ar") for m in modes]
    h = max(i.height for i in ims)
    s = Image.new("RGB", (400 * len(ims), h), "white")
    for k, i in enumerate(ims):
        s.paste(i, (k * 400, 0))
    s.save(out)
sheet(("light",), "side-by-side/three-samples-light.png")
sheet(("dark",), "side-by-side/three-samples-dark.png")
