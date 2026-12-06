"""Day counter test on the exported file.

For each numeral: the run of consecutive frames in which it is fully drawn
(its ink mask matches a rest-frame template, IoU >= 0.9). Each run must be
at least the reading time of one digit (0.3 s + 0.25 s = 17 frames at 30 fps)
and each gap between runs at most 4 frames.

Usage: numeral_test.py <lang> <digit:frame,...> [first] [last]
"""

import json
import subprocess
import sys

import numpy as np

W, H = 1080, 1920
BOX = (400, 680, 680, 920)  # x0, y0, x1, y1 around the numeral box
READ = 17
GAP = 4

lang = sys.argv[1]
tpl_frames = {
    int(k): int(v) for k, v in (x.split(":") for x in sys.argv[2].split(","))
}
first = int(sys.argv[3]) if len(sys.argv) > 3 else 75
last = int(sys.argv[4]) if len(sys.argv) > 4 else 225
src = f"out/rimal-reel-{lang}-master.mp4"


def crop(n):
    x0, y0, x1, y1 = BOX
    vf = f"select=eq(n\\,{n}),crop={x1 - x0}:{y1 - y0}:{x0}:{y0},format=gray"
    r = subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-i",
            src,
            "-vf",
            vf,
            "-frames:v",
            "1",
            "-f",
            "rawvideo",
            "-",
        ],
        capture_output=True,
    )
    return np.frombuffer(r.stdout, np.uint8).reshape(y1 - y0, x1 - x0)


def ink(a):
    a = a.astype(int)
    return np.abs(a - np.median(a)) > 60


def all_crops():
    x0, y0, x1, y1 = BOX
    vf = f"crop={x1 - x0}:{y1 - y0}:{x0}:{y0},format=gray"
    r = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", src, "-vf", vf, "-f", "rawvideo", "-"],
        capture_output=True,
    )
    return np.frombuffer(r.stdout, np.uint8).reshape(-1, y1 - y0, x1 - x0)


tpl = {d: ink(crop(f)) for d, f in tpl_frames.items()}
crops = all_crops()
state = []
for n in range(first, last):
    m = ink(crops[n])
    best, who = 0.0, None
    for d, t in tpl.items():
        u = (m | t).sum()
        iou = (m & t).sum() / u if u else 0
        if iou > best:
            best, who = iou, d
    state.append(who if best >= 0.9 else None)

runs, gaps = [], []
i = 0
while i < len(state):
    j = i
    while j < len(state) and state[j] == state[i]:
        j += 1
    (runs if state[i] is not None else gaps).append(
        dict(digit=state[i], start=first + i, frames=j - i)
    )
    i = j
bad_runs = [r for r in runs if r["frames"] < READ]
inner_gaps = [
    g for g in gaps if g["start"] > first and g["start"] + g["frames"] < last
]
bad_gaps = [g for g in inner_gaps if g["frames"] > GAP]
out = dict(
    lang=lang,
    runs=runs,
    gaps=inner_gaps,
    need_run=READ,
    max_gap=GAP,
    runs_too_short=bad_runs,
    gaps_too_long=bad_gaps,
    verdict="pass" if not bad_runs and not bad_gaps else "fail",
)
print(json.dumps(out))
sys.exit(0 if out["verdict"] == "pass" else 1)
