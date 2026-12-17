# Builds the side-by-side pictures: our card page beside a crop of each
# rival's public product-page mockup (captured with tools/capture.mjs).
# Run from lab/w-card-redesign: python3 compose.py
import os, subprocess
from PIL import Image, ImageDraw, ImageFont
R = "rivals/"
# Rival pictures are never committed (LEDGER 4mg): fetched here when
# missing, from the public pages, with tools/capture.mjs.
SITES = {"blinq_me_solutions_digital-business-card":
         "https://blinq.me/solutions/digital-business-card",
         "www_hihello_com_digital-business-cards":
         "https://www.hihello.com/digital-business-cards",
         "popl_co_pages_digital-business-card":
         "https://popl.co/pages/digital-business-card",
         "brandmark_io": "https://brandmark.io",
         "www_brandcrowd_com": "https://www.brandcrowd.com",
         "skyne_com": "https://skyne.com", "marrow_red": "https://marrow.red",
         "aimstyle_com": "https://aimstyle.com", "vowels_ae": "https://vowels.ae"}
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
for d, u in SITES.items():
    if not os.path.exists(R + d + "/phone-first.png"):
        subprocess.run(["node", "--import", "tsx", "tools/capture.mjs", u,
            "--phone-only", "--out", os.path.join(ROOT, "lab/w-card-redesign",
            R + d)], cwd=ROOT, check=False)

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

# nine references (see README): two sheets, ours beside each reference
def p9(im, cap, h=900):
    p = Image.new("RGB", (390, h + 34), (230, 230, 230))
    if im is not None:
        im = im.convert("RGB")
        im = im.resize((390, round(im.height * 390 / im.width)))
        p.paste(im.crop((0, 0, 390, min(h, im.height))), (0, 34))
    ImageDraw.Draw(p).text((8, 10), cap, fill=(0, 0, 0))
    return p
def top(n):
    im = Image.open(f"shots/{n}.png")
    return im.crop((0, 0, im.width, round(im.width * 900 / 390)))
def row(ps, out):
    s = Image.new("RGB", (396 * len(ps), ps[0].height), "white")
    for k, p in enumerate(ps):
        s.paste(p, (k * 396, 0))
    s.save(out)
def first(d):
    return Image.open(R + d + "/phone-first.png")
blinq = Image.open(CROPS["blinq"][0]).crop(CROPS["blinq"][1])
hih = Image.open(CROPS["hihello"][0]).crop(CROPS["hihello"][1])
popl = Image.open(CROPS["popl"][0]).crop(CROPS["popl"][1])
row([p9(top("contracting-en-light"), "ours (en) - for lead review"),
     p9(blinq, "blinq.me product mockup"), p9(hih, "hihello.com mockup"),
     p9(popl, "popl.co mockup"), p9(first("brandmark_io"), "brandmark.io"),
     p9(first("www_brandcrowd_com"), "brandcrowd.com")],
    "side-by-side/nine-refs-1-of-2.png")
row([p9(top("cafe-ar-light"), "ours (ar) - for lead review"),
     p9(first("skyne_com"), "skyne.com"), p9(first("marrow_red"), "marrow.red"),
     p9(first("aimstyle_com"), "aimstyle.com"),
     p9(first("vowels_ae"), "vowels.ae: loader only (not seen)"),
     p9(None, "looka.com: walled (not seen)")],
    "side-by-side/nine-refs-2-of-2.png")
