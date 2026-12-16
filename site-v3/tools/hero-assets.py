"""Make the hero deliverables (AVIF + WebP) from the fixed masters."""
from PIL import Image
import os

JOBS = [("hero-wide-en-fixed", "hero-en", (1920, 1280), 250),
        ("hero-wide-ar-fixed", "hero-ar", (1920, 1280), 250),
        ("hero-phone-fixed", "hero-phone", (1152, 828), 120)]
for src, name, widths, budget in JOBS:
    im = Image.open(f"concepts/{src}.png").convert("RGB")
    for w in widths:
        r = im.resize((w, round(im.height * w / im.width)),
                      Image.LANCZOS)
        for ext, qs in (("avif", range(88, 20, -4)),
                        ("webp", range(96, 30, -4))):
            for q in qs:
                p = f"public/hero/{name}-{w}.{ext}"
                r.save(p, quality=q)
                if os.path.getsize(p) <= budget * 1024:
                    break
            print(p, q, os.path.getsize(p) // 1024, "KB")
