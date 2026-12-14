# python3 page-pack.py <in dir> <out dir>: full-page PNGs to WebP under 150 KB.
import sys, os
from PIL import Image
src, dst = sys.argv[1:3]
os.makedirs(dst, exist_ok=True)
for n in sorted(os.listdir(src)):
    if not n.endswith(".png"): continue
    im = Image.open(os.path.join(src, n)).convert("RGB")
    out = os.path.join(dst, n.replace(".png", ".webp"))
    for scale in (1.0, 0.8, 0.65, 0.5):
        w = round(im.width * scale)
        h = round(im.height * w / im.width)
        r = im.resize((w, h), Image.LANCZOS) if scale < 1 else im
        for q in (70, 55, 40, 30):
            r.save(out, "WEBP", quality=q, method=6)
            if os.path.getsize(out) < 150_000: break
        else: continue
        break
    print(n, r.size, os.path.getsize(out) // 1000, "KB")
