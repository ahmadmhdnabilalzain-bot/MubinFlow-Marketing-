"""Writes SRT and ASS captions with pysubs2 (MIT). Usage:
  captions_write.py JOB.json
JOB: { "cues": [{start, end, lines}], "lang": a language code,
  "width": px, "height": px, "fontFamily": s, "fontPx": n,
  "encoding": 1|178, "safe": {top, bottom, left, right} (shares),
  "srt": path, "ass": path }
One JSON line on stdout; exit 2 with {"error": ...} for a bad job.
An ASS caption sits bottom-centre, its bottom edge (outline and
shadow included) at the safe margin, and wraps inside the side margins; Arabic is Encoding 178 and keeps logical order (the player
applies the right-to-left rules).
"""
import json
import sys

import pysubs2

WHITE = pysubs2.Color(255, 255, 255, 0)
INK = pysubs2.Color(0, 0, 0, 0)
SHADE = pysubs2.Color(0, 0, 0, 96)
OUTLINE = 4
SHADOW = 1


def build(job: dict) -> "pysubs2.SSAFile":
    subs = pysubs2.SSAFile()
    subs.info["PlayResX"] = str(job["width"])
    subs.info["PlayResY"] = str(job["height"])
    subs.info["ScaledBorderAndShadow"] = "yes"
    subs.info["WrapStyle"] = "0"
    safe = job["safe"]
    # the margins keep the outline and the shadow inside the safe zone
    ink = OUTLINE + SHADOW
    subs.styles["Caption"] = pysubs2.SSAStyle(
        fontname=job["fontFamily"], fontsize=job["fontPx"], bold=True,
        primarycolor=WHITE, secondarycolor=WHITE, outlinecolor=INK,
        backcolor=SHADE, outline=OUTLINE, shadow=SHADOW, borderstyle=1,
        alignment=pysubs2.Alignment.BOTTOM_CENTER,
        marginl=round(safe["left"] * job["width"]) + ink,
        marginr=round(safe["right"] * job["width"]) + ink,
        marginv=round(safe["bottom"] * job["height"]) + ink,
        encoding=int(job["encoding"]))
    for c in job["cues"]:
        text = "\\N".join(c["lines"])
        subs.append(pysubs2.SSAEvent(
            start=round(c["start"] * 1000), end=round(c["end"] * 1000),
            text=text, style="Caption"))
    return subs


def main(argv=None) -> int:
    argv = sys.argv[1:] if argv is None else argv
    try:
        with open(argv[0], encoding="utf-8") as f:
            job = json.load(f)
        if not job["cues"]:
            raise ValueError("no captions to write")
        if job["lang"] == "ar" and int(job["encoding"]) != 178:
            raise ValueError("Arabic captions are Encoding 178")
        subs = build(job)
        subs.save(job["ass"], encoding="utf-8", format_="ass")
        subs.save(job["srt"], encoding="utf-8", format_="srt")
    except (KeyError, IndexError, ValueError, OSError) as e:
        print(json.dumps({"error": f"{type(e).__name__}: {e}"}))
        return 2
    print(json.dumps({"events": len(subs), "pysubs2": pysubs2.__version__}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
