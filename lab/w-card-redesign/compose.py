# Builds the side-by-side pictures: our card page beside crops and full
# phone screenshots of the references. Rival pictures are never committed
# (LEDGER 4mg): missing ones are fetched here with tools/capture.mjs from
# the public pages. From the repository root:
#   python3 lab/w-card-redesign/compose.py
import os, subprocess, sys
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
os.chdir(HERE)
R = "rivals/"
SITES = {
  "blinq": ("blinq_me_solutions_digital-business-card",
            "https://blinq.me/solutions/digital-business-card"),
  "hihello": ("www_hihello_com_digital-business-cards",
              "https://www.hihello.com/digital-business-cards"),
  "popl": ("popl_co_pages_digital-business-card",
           "https://popl.co/pages/digital-business-card"),
  "brandmark": ("brandmark_io", "https://brandmark.io"),
  "brandcrowd": ("www_brandcrowd_com", "https://www.brandcrowd.com"),
  "skyne": ("skyne_com", "https://skyne.com"),
  "marrow": ("marrow_red", "https://marrow.red"),
  "aimstyle": ("aimstyle_com", "https://aimstyle.com"),
  "vowels": ("vowels_ae", "https://vowels.ae"),
}
for d, u in SITES.values():
    if not os.path.exists(R + d + "/phone-full.png"):
        subprocess.run(["node", "--import", "tsx", "tools/capture.mjs", u,
            "--phone-only", "--out", os.path.join(HERE, R + d)], cwd=ROOT)

def ours(n):
    im = Image.open(f"shots/{n}.png").convert("RGB")
    return im.resize((390, round(im.height * 390 / im.width)))
def pad(im, h, bg=None):
    bg = bg or im.getpixel((3, im.height - 2))
    c = Image.new("RGB", (im.width, h), bg)
    c.paste(im, (0, 0))
    return c
def label(im, cap):
    p = Image.new("RGB", (im.width, im.height + 26), (235, 235, 235))
    p.paste(im, (0, 26))
    ImageDraw.Draw(p).text((6, 7), cap, fill=(0, 0, 0))
    return p
def row(ps, out, gap=8):
    h = max(p.height for p in ps)
    s = Image.new("RGB", (sum(p.width + gap for p in ps), h), "white")
    x = 0
    for p in ps:
        s.paste(pad(p, h, (235, 235, 235)), (x, 0)); x += p.width + gap
    s.save(out)

# 1. our own: both layouts, three samples, light and dark (en and ar)
for scheme in ("light", "dark"):
    ps = []
    for n in ("contracting", "clinic", "cafe"):
        for lay in ("cover", "portrait"):
            for lg in ("en", "ar"):
                f = f"{n}-{lay}-{lg}-{scheme}"
                if os.path.exists(f"shots/{f}.png"):
                    ps.append(label(ours(f), f))
    h = max(p.height for p in ps)
    row(ps, f"side-by-side/three-samples-{scheme}.png")

# 2. first screens: ours beside every reference (two sheets)
def crop_top(im, h=900):
    return im.crop((0, 0, im.width, min(h, im.height)))
def first(d):
    im = Image.open(R + d + "/phone-first.png").convert("RGB")
    return im.resize((390, round(im.height * 390 / im.width)))
def panel(im, cap):
    return label(crop_top(im), cap)
blq = Image.open(R + SITES["blinq"][0] + "/sections/phone-01-hero.png"
                 ).convert("RGB").crop((0, 435, 390, 833))
hih = Image.open(R + SITES["hihello"][0] + "/sections/phone-02-hero.png"
                 ).convert("RGB").crop((0, 480, 390, 830))
ppl = Image.open(R + SITES["popl"][0] + "/sections/phone-06-band.png"
                 ).convert("RGB").crop((30, 270, 360, 560))
oc, op = ours("contracting-cover-en-light"), ours("clinic-portrait-en-light")
row([panel(oc, "ours: cover-led (en) - for lead review"),
     panel(op, "ours: portrait-led (en) - for lead review"),
     panel(blq, "blinq.me product mockup"),
     panel(hih, "hihello.com product mockup"),
     panel(ppl, "popl.co product mockup")],
    "side-by-side/nine-refs-1-of-2.png")
row([panel(ours("cafe-cover-ar-light"), "ours: cover-led (ar)"),
     panel(ours("contracting-portrait-ar-light"), "ours: portrait-led (ar)")]
    + [panel(first(SITES[k][0]), k + ".com first screen") for k in
       ("brandmark", "brandcrowd", "skyne", "marrow", "aimstyle")],
    "side-by-side/nine-refs-2-of-2.png")

# 3. the whole of both: ours (full page) beside the rival's whole phone
# screenshot, cut into columns and shown at half size
def whole(key, mine, out):
    d = SITES[key][0]
    rv = Image.open(R + d + "/phone-full.png").convert("RGB")
    rv = rv.resize((195, round(rv.height * 0.5)))
    m = ours(mine)
    H = min(max(m.height, 1400), 2400)
    cols = min(8, -(-rv.height // H))
    ps = [label(pad(m, H), f"ours: {mine}")]
    for c in range(cols):
        part = rv.crop((0, c * H, 195, min(rv.height, (c + 1) * H)))
        ps.append(label(pad(part, H, (255, 255, 255)),
            f"{key} full page, part {c + 1}/{cols}" if c == 0 else
            f"part {c + 1}"))
    row(ps, out)
for key in SITES:
    if key == "vowels":
        continue   # only a loader page comes (not a valid capture)
    p = os.path.join(R + SITES[key][0], "phone-full.png")
    if not os.path.exists(p):
        print("no full screenshot for", key); continue
    whole(key, "contracting-cover-en-light", f"side-by-side/full-{key}-cover.png")
    whole(key, "clinic-portrait-en-light", f"side-by-side/full-{key}-portrait.png")
