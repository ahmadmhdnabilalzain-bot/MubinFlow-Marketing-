# Text measures from lossless stills: size, safe zone, contrast, colour,
# overlap, reading time against hold. Writes work/m-text.json.
import json, numpy as np
from PIL import Image
from PIL import ImageFilter


def dil(m, k):
    im = Image.fromarray((m * 255).astype("uint8")).filter(
        ImageFilter.MaxFilter(2 * k + 1)
    )
    return np.array(im) > 0


E = json.load(open("work/text-elements.json"))
copy = json.load(open("src/copy.json"))
ZONE = (65, 269, 1015, 1248)
H = 1920
SIZE = {
    "hook1": 136,
    "hook2": 136,
    "day": 96,
    "num1": 268,
    "num2": 268,
    "num3": 268,
    "num4": 268,
    "action": 88,
    "pilltext": 56,
    "num5": 268,
    "loc": 65,
    "door": 110,
    "logoAr": 150,
    "logoEn": 72,
    "pill": 56,
    "terms": 44,
}
# expected ink hex (brand values) and the band each size belongs to
INK = {
    "hook1": "1B1613",
    "hook2": "9C4A1E",
    "day": ("E5935A", "1B1613"),
    "num1": "F5EEE3",
    "num2": "F5EEE3",
    "num3": "1B1613",
    "num4": "1B1613",
    "action": "F5EEE3",
    "pilltext": "1B1613",
    "num5": "1B1613",
    "loc": "F5EEE3",
    "door": "1B1613",
    "logoAr": "F5EEE3",
    "logoEn": "F5EEE3",
    "pill": "1B1613",
    "terms": "F5EEE3",
}
BAND = {
    "hook1": "hook 7-10%",
    "hook2": "hook 7-10%",
    "day": "hero line 4.5-6.5%",
    "num1": "hero word 10-14% (numeral, type as image)",
    "num2": "hero word",
    "num3": "hero word",
    "num4": "hero word",
    "action": "hero line 4.5-6.5%",
    "pilltext": "support 2.8-3.6%",
    "num5": "hero word",
    "loc": "support 2.8-3.6%",
    "door": "hero line 4.5-6.5%",
    "logoAr": "lockup (brand mark)",
    "logoEn": "lockup (brand mark)",
    "pill": "support 2.8-3.6%",
    "terms": "small, floor 44 px",
}


def lum(c):
    c = np.asarray(c, float) / 255
    c = np.where(c <= 0.03928, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return (
        c @ np.array([0.2126, 0.7152, 0.0722])
        if c.ndim == 1
        else c[..., 0] * 0.2126 + c[..., 1] * 0.7152 + c[..., 2] * 0.0722
    )


def ratio(a, b):
    hi, lo = max(a, b), min(a, b)
    return (hi + 0.05) / (lo + 0.05)


res = {}
for lang in ("en", "ar"):
    rows = []
    for i, (id_, fr) in enumerate(E):
        full = np.array(
            Image.open(f"work/txt/{lang}-{fr}-full.png").convert("RGB"), int
        )
        no = np.array(
            Image.open(f"work/txt/{lang}-{fr}-{id_}-{i}-no.png").convert(
                "RGB"
            ),
            int,
        )
        d = np.abs(full - no).max(axis=2)
        m = d > 40
        ys, xs = np.where(m)
        if len(ys) == 0:
            rows.append(dict(id=id_, frame=fr, error="no ink found"))
            continue
        x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
        core = m & (d > np.percentile(d[m], 70))
        ink = np.median(full[core if core.any() else m], axis=0).astype(int)
        gm = dil(m, 8) & ~dil(m, 2)
        ground = no[gm]
        gl = lum(ground)
        il = float(lum(ink))
        rr = np.array(
            [ratio(il, g) for g in np.percentile(gl, [1, 5, 50, 95, 99])]
        )
        worst = float(min(ratio(il, gl.min()), ratio(il, gl.max())))
        exp = INK[id_]
        rows.append(
            dict(
                id=id_,
                frame=fr,
                bbox=[int(x0), int(y0), int(x1), int(y1)],
                ink_hex="%02X%02X%02X" % tuple(ink),
                declared_px=SIZE[id_],
                share_of_height=round(SIZE[id_] / H * 100, 2),
                band=BAND[id_],
                ink_height_px=int(y1 - y0 + 1),
                ink_width_px=int(x1 - x0 + 1),
                contrast_worst_pixel=round(worst, 2),
                contrast_p5_p50=[
                    round(float(rr[1]), 2),
                    round(float(rr[2]), 2),
                ],
                inside_zone=bool(
                    x0 >= ZONE[0]
                    and x1 <= ZONE[2]
                    and y0 >= ZONE[1]
                    and y1 <= ZONE[3]
                ),
                expected_ink=exp,
            )
        )
    res[lang] = rows
json.dump(res, open("work/m-text.json", "w"), indent=1)
for l in res:
    for r in res[l]:
        print(
            l,
            r["id"],
            r.get("bbox"),
            r.get("ink_hex"),
            r.get("contrast_worst_pixel"),
            r.get("inside_zone"),
        )
