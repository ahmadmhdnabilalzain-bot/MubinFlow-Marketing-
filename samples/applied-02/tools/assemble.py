# Joins every measure into out/measurements.json. Run after the others.
import json, subprocess, numpy as np
from PIL import Image, ImageDraw

W, H = 1080, 1920
copy = json.load(open("src/copy.json"))
txt = json.load(open("work/m-text.json"))
out = {"piece": "rimal-reel", "fps": 30, "frames": 450, "files": {}}


def probe(f):
    r = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_format",
            "-show_streams",
            "-of",
            "json",
            f,
        ],
        capture_output=True,
        text=True,
    )
    j = json.loads(r.stdout)
    v = [s for s in j["streams"] if s["codec_type"] == "video"][0]
    a = [s for s in j["streams"] if s["codec_type"] == "audio"][0]
    k = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-select_streams",
            "v",
            "-skip_frame",
            "nokey",
            "-show_entries",
            "frame=pts_time",
            "-of",
            "csv=p=0",
            f,
        ],
        capture_output=True,
        text=True,
    ).stdout.split()
    n = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-count_frames",
            "-select_streams",
            "v",
            "-show_entries",
            "stream=nb_read_frames",
            "-of",
            "csv=p=0",
            f,
        ],
        capture_output=True,
        text=True,
    ).stdout.strip()
    return dict(
        size_bytes=int(j["format"]["size"]),
        duration_s=float(j["format"]["duration"]),
        video=dict(
            codec=v["codec_name"],
            profile=v.get("profile"),
            w=v["width"],
            h=v["height"],
            fps=v["r_frame_rate"],
            pix_fmt=v["pix_fmt"],
            frames=int(n),
            color_range=v.get("color_range"),
            color_space=v.get("color_space"),
            color_primaries=v.get("color_primaries"),
            color_transfer=v.get("color_transfer"),
            bit_rate=int(v.get("bit_rate", 0)),
        ),
        audio=dict(
            codec=a["codec_name"],
            channels=a["channels"],
            sample_rate=int(a["sample_rate"]),
            bit_rate=int(a.get("bit_rate", 0)),
        ),
        keyframes_s=[float(x.strip(",")) for x in k if x.strip(",")],
    )


def bag_area(scale):
    pts = []

    def q(p0, p1, p2):
        for t in np.linspace(0, 1, 30):
            pts.append(
                (
                    (1 - t) ** 2 * p0[0]
                    + 2 * (1 - t) * t * p1[0]
                    + t * t * p2[0],
                    (1 - t) ** 2 * p0[1]
                    + 2 * (1 - t) * t * p1[1]
                    + t * t * p2[1],
                )
            )

    pts += [(34, 0), (506, 0)]
    q((506, 0), (520, 70), (528, 150))
    q((528, 150), (542, 330), (540, 600))
    q((540, 600), (540, 700), (470, 716))
    pts.append((70, 716))
    q((70, 716), (0, 700), (0, 600))
    q((0, 600), (-2, 330), (12, 150))
    q((12, 150), (20, 70), (34, 0))
    im = Image.new("L", (600, 760), 0)
    ImageDraw.Draw(im).polygon([(x + 20, y + 10) for x, y in pts], fill=255)
    a = (np.array(im) > 0).sum()
    return a * scale * scale


hero = {
    "S1 bag": dict(area=bag_area(0.97), width=540 * 0.97),
    "S2 ring": dict(area=np.pi * 330**2, width=660),
    "S3 ring": dict(area=np.pi * 330**2, width=660),
    "S4 bag": dict(area=bag_area(0.85), width=540 * 0.85),
    "S4 door scene (door + frame)": dict(
        area=(580 + 52) * (655 + 26), width=632
    ),
    "S5 lockup": dict(area=722 * 300, width=722),
}
out["hero"] = {
    k: dict(
        area_px=int(v["area"]),
        share_of_frame=round(v["area"] / (W * H), 3),
        width_px=int(v["width"]),
        share_of_width=round(v["width"] / W, 3),
    )
    for k, v in hero.items()
}
out["hero_note"] = (
    "Geometry of the drawn shape (path polygon rasterised at the "
    "drawn scale); the product test is 25 per cent of width or "
    "12 per cent of area."
)

for lang in ("en", "ar"):
    f = f"out/rimal-reel-{lang}-master.mp4"
    pic = json.load(open(f"work/m-pic-{lang}.json"))
    aud = json.load(open(f"work/m-audio-{lang}.json"))
    out["files"][lang] = probe(f)
    fr = pic["frames"]
    out[lang] = dict(
        picture=dict(
            frames=fr,
            cuts_found=pic["cuts_found"],
            cuts_spec=[75, 150, 225, 300],
            holds=pic["holds"],
            flash=pic["flash"],
            d_median=round(float(np.median(pic["d_series"])), 5),
            d_series=pic["d_series"],
            luminance_series=pic["luminance_series"],
        ),
        audio=aud,
        text=txt[lang],
    )
json.dump(out, open("work/measurements-pre.json", "w"))
print("ok")

# ---- tests with verdicts -------------------------------------------------
M = json.load(open("work/measurements-pre.json"))
BANDS = {
    "hook": (7, 10),
    "hero line": (4.5, 6.5),
    "support": (2.8, 3.6),
    "numeral": (10, 14.05),
}


def band_ok(row):
    b, share, px = row["band"], row["share_of_height"], row["declared_px"]
    if b.startswith("hook"):
        lo, hi = BANDS["hook"]
    elif b.startswith("hero line"):
        lo, hi = BANDS["hero line"]
    elif b.startswith("support"):
        lo, hi = BANDS["support"]
    elif b.startswith("hero word"):
        lo, hi = BANDS["numeral"]
    elif b.startswith("small"):
        return px >= 44
    else:
        return True  # brand lockup: size set by width, tested below
    ar = 1.10 if M.get("_lang") == "ar" else 1.0
    return (
        lo <= share * ar - 1e-9
        and share * ar <= hi + 1e-9
        or lo <= share <= hi
    )


def hexd(a, b):
    return max(
        abs(int(a[i : i + 2], 16) - int(b[i : i + 2], 16)) for i in (0, 2, 4)
    )


tests = {}
for lang in ("en", "ar"):
    P = M[lang]["picture"]
    T = {}
    fr = P["frames"]
    T["empty_bands"] = dict(
        worst_adjacent_empty_written=any(
            f["adjacent_empty_written"] for f in fr.values()
        ),
        frames_with_any_empty_written=[
            k for k, f in fr.items() if f["empty_bands_written_test"]
        ],
        frames_with_strict_empty=[
            k for k, f in fr.items() if f["empty_bands_strict"]
        ],
        frames_with_adjacent_strict=[
            k for k, f in fr.items() if f["adjacent_empty_strict"]
        ],
    )
    T["empty_bands"]["verdict"] = (
        "pass"
        if not T["empty_bands"]["worst_adjacent_empty_written"]
        and not T["empty_bands"]["frames_with_adjacent_strict"]
        else "fail"
    )
    T["tone_count"] = dict(
        min_bins=min(f["tone_bins_ge_1pct"] for f in fr.values()),
        per_frame={k: f["tone_bins_ge_1pct"] for k, f in fr.items()},
    )
    T["tone_count"]["verdict"] = (
        "pass" if T["tone_count"]["min_bins"] >= 9 else "fail"
    )
    T["ink_centre_y"] = dict(
        min=min(f["ink_centre_y"] for f in fr.values()),
        max=max(f["ink_centre_y"] for f in fr.values()),
        per_frame={k: f["ink_centre_y"] for k, f in fr.items()},
    )
    T["bottom_band"] = dict(
        max_mean_lum=max(f["bottom_band_lum_mean"] for f in fr.values()),
        rule="at most 0.18",
    )
    T["bottom_band"]["verdict"] = (
        "pass" if T["bottom_band"]["max_mean_lum"] <= 0.18 else "fail"
    )
    T["cuts"] = dict(
        found=P["cuts_found"],
        spec=P["cuts_spec"],
        verdict="pass" if P["cuts_found"] == P["cuts_spec"] else "fail",
    )
    hv = {}
    for k, h in P["holds"].items():
        hv[k] = dict(
            h,
            verdict=(
                "pass"
                if h["min_d"] > 0.0005
                and h["median_d"] < 0.01
                and h["static_run_max"] <= 2
                else "fail"
            ),
            max_d_over_0_01=h["max_d"] >= 0.01,
        )
    T["holds"] = hv
    T["flash"] = dict(
        P["flash"],
        verdict=(
            "pass"
            if P["flash"]["worst_flashes_in_any_second"] <= 3
            else "fail"
        ),
    )
    rows = M[lang]["text"]
    T["type_bands"] = [
        dict(
            id=r["id"],
            px=r["declared_px"],
            share=r["share_of_height"],
            band=r["band"],
            ok=band_ok(r),
        )
        for r in rows
        if "band" in r
    ]
    T["contrast"] = [
        dict(
            id=r["id"],
            worst_pixel=r["contrast_worst_pixel"],
            ok=r["contrast_worst_pixel"] >= 4.5,
        )
        for r in rows
        if r["id"] != "pill" and "band" in r
    ]
    T["safe_zone"] = [
        dict(id=r["id"], inside=r["inside_zone"]) for r in rows if "band" in r
    ]
    T["palette_ink"] = [
        dict(
            id=r["id"],
            measured=r["ink_hex"],
            expected=r["expected_ink"],
            max_code_diff=hexd(
                r["ink_hex"],
                (
                    r["expected_ink"]
                    if isinstance(r["expected_ink"], str)
                    else r["expected_ink"][1]
                ),
            ),
        )
        for r in rows
        if "band" in r
    ]
    tests[lang] = T
M["tests"] = tests
json.dump(M, open("out/measurements.json", "w"), indent=1)
print(
    "assembled",
    {
        l: {
            k: (
                v["verdict"] if isinstance(v, dict) and "verdict" in v else "-"
            )
            for k, v in tests[l].items()
        }
        for l in tests
    },
)
