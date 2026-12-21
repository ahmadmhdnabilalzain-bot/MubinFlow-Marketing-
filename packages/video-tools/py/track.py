"""Point and planar tracker.

Usage:
  python track.py point <video> --at X,Y [--radius R] [--start F]
      [--frames N]
  python track.py plane <video> --quad X0,Y0,X1,Y1,X2,Y2,X3,Y3
      [--start F] [--frames N]

Corner features inside the start region are followed from frame to
frame with pyramidal Lucas-Kanade; each follow is checked by tracking
it back (forward-backward error), and a feature that does not come home
is dropped. A point is the median shift of the features that agree; a
plane is the homography (RANSAC) of start positions to current ones,
applied to the start quad. When too few features survive, or the
result is not a sane shape, the track is LOST from that frame on: the
frame says so and carries no position. A lost track is never guessed
and never picked up again. This file measures; the verdicts live in
src/track.ts.

Exit 0 on success (last stdout line is JSON), 2 on a refusal with
{"error": "..."}.
"""
import argparse
import json
import math
import sys

import cv2
import numpy as np

VERSION = 1
MAX_FEATURES = 80
FB_MAX = 1.0       # px: forward-backward error a feature may have
AGREE_MAX = 3.0    # px: distance from the median a feature may sit
POINT_MIN = 3      # features a point needs
PLANE_MIN = 8      # features a plane needs
RANSAC_PX = 3.0
AREA_RANGE = (0.2, 5.0)
LK = dict(winSize=(21, 21), maxLevel=3, criteria=(
    cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 30, 0.01))


class Refusal(Exception):
    pass


class Args(argparse.ArgumentParser):
    """Says a bad command line as a refusal, not as usage text."""

    def error(self, message):
        raise Refusal(message)


def open_clip(path: str, start: int):
    cap = cv2.VideoCapture(path)
    if not cap.isOpened():
        raise Refusal(f"cannot open the video {path}")
    meta = {"width": int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)),
            "height": int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT)),
            "fps": round(cap.get(cv2.CAP_PROP_FPS), 3)}
    cap.set(cv2.CAP_PROP_POS_FRAMES, start)
    return cap, meta


def gray_frames(cap, count):
    """Grey frames one at a time, so a long clip is never held whole."""
    n = 0
    try:
        while count is None or n < count:
            ok, img = cap.read()
            if not ok:
                return
            n += 1
            yield cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    finally:
        cap.release()


def seed(gray, mask, need: int) -> np.ndarray:
    pts = cv2.goodFeaturesToTrack(gray, MAX_FEATURES, 0.01, 4, mask=mask)
    if pts is None or len(pts) < need:
        got = 0 if pts is None else len(pts)
        raise Refusal(f"only {got} trackable corners at the start "
                      f"(need {need}); pick a region with texture")
    return pts.reshape(-1, 2).astype(np.float32)


def follow(prev, cur, pts):
    """Positions in `cur` of `pts`, and which ones came home."""
    p = pts.reshape(-1, 1, 2)
    nxt, st, _ = cv2.calcOpticalFlowPyrLK(prev, cur, p, None, **LK)
    back, st2, _ = cv2.calcOpticalFlowPyrLK(cur, prev, nxt, None, **LK)
    fb = np.linalg.norm((back - p).reshape(-1, 2), axis=1)
    h, w = cur.shape
    n = nxt.reshape(-1, 2)
    inside = (n[:, 0] >= 0) & (n[:, 0] < w) & (n[:, 1] >= 0) & \
        (n[:, 1] < h)
    ok = (st.ravel() == 1) & (st2.ravel() == 1) & (fb < FB_MAX) & inside
    return n, ok


class Point:
    need = POINT_MIN

    def __init__(self, at):
        self.at = np.array(at, np.float32)

    def region(self, shape, radius):
        m = np.zeros(shape, np.uint8)
        cv2.circle(m, (int(round(self.at[0])), int(round(self.at[1]))),
                   int(radius), 255, -1)
        return m

    def solve(self, ref, cur):
        d = cur - ref
        med = np.median(d, axis=0)
        keep = np.linalg.norm(d - med, axis=1) <= AGREE_MAX
        if keep.sum() < max(self.need, len(ref) // 2):
            return None, keep, "the features no longer agree"
        shift = np.median(d[keep], axis=0)
        return {"pos": self.at + shift}, keep, None


class Plane:
    need = PLANE_MIN

    def __init__(self, quad):
        self.quad = np.array(quad, np.float32).reshape(4, 2)
        if area(self.quad) <= 0 or not convex(self.quad):
            raise Refusal("--quad must give the 4 corners in order around "
                          "the region (a bow-tie or flat shape has no area "
                          "to follow)")

    def region(self, shape, _radius):
        m = np.zeros(shape, np.uint8)
        cv2.fillConvexPoly(m, self.quad.astype(np.int32), 255)
        return m

    def solve(self, ref, cur):
        h, inl = cv2.findHomography(ref, cur, cv2.RANSAC, RANSAC_PX)
        if h is None or inl is None or inl.sum() < self.need:
            return None, np.zeros(len(ref), bool), \
                "too few features fit one plane"
        keep = inl.ravel() == 1
        q = cv2.perspectiveTransform(
            self.quad.reshape(1, 4, 2), h).reshape(4, 2)
        if not sane(self.quad, q):
            return None, keep, "the plane folded or collapsed"
        return {"quad": q, "pos": q.mean(axis=0)}, keep, None


def area(q) -> float:
    return abs(cv2.contourArea(q.astype(np.float32)))


def turns(q) -> list:
    """The cross product at each corner; one sign all round is convex."""
    s = []
    for i in range(4):
        a, b, c = q[i], q[(i + 1) % 4], q[(i + 2) % 4]
        s.append((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]))
    return s


def convex(q) -> bool:
    s = turns(q)
    return all(v > 0 for v in s) or all(v < 0 for v in s)


def same_hand(q0, q1) -> bool:
    """A quad turns the same way as before; a mirror image does not."""
    return (turns(q0)[0] > 0) == (turns(q1)[0] > 0)


def sane(q0, q1) -> bool:
    a0 = area(q0)
    return convex(q1) and same_hand(q0, q1) and a0 > 0 and \
        AREA_RANGE[0] <= area(q1) / a0 <= AREA_RANGE[1]


def r3(x) -> float:
    return round(float(x), 3)


def row(i, fps, found, res=None, n=0, reason=None) -> dict:
    out = {"frame": i, "time": r3(i / fps) if fps else 0.0,
           "found": found, "features": int(n)}
    if found:
        out["x"], out["y"] = r3(res["pos"][0]), r3(res["pos"][1])
        if "quad" in res:
            out["quad"] = [[r3(a), r3(b)] for a, b in res["quad"]]
    else:
        out["reason"] = reason
    return out


def first_row(model, kind, fps, n) -> dict:
    res = {"pos": model.at} if kind == "point" else \
        {"pos": model.quad.mean(axis=0), "quad": model.quad}
    return row(0, fps, True, res, n)


def step(model, prev, img, ref, cur):
    """One frame on: (result, ref, cur, why-lost)."""
    nxt, ok = follow(prev, img, cur)
    ref, cur = ref[ok], nxt[ok]
    if len(ref) < model.need:
        return None, ref, cur, "too few features survive"
    res, keep, why = model.solve(ref, cur)
    return res, ref[keep], cur[keep], why


def run(kind, video, init, radius=32, start=0, count=None) -> dict:
    check_numbers(radius, start, count)
    model = Point(init) if kind == "point" else Plane(init)
    cap, meta = open_clip(video, start)
    frames = gray_frames(cap, count)
    prev = next(frames, None)
    if prev is None:
        raise Refusal(f"no frames from frame {start}")
    ref = seed(prev, model.region(prev.shape, radius), model.need)
    cur = ref.copy()
    rows = [first_row(model, kind, meta["fps"], len(ref))]
    lost = None
    for i, img in enumerate(frames, 1):
        res = None
        if not lost:
            res, ref, cur, lost = step(model, prev, img, ref, cur)
        rows.append(row(i, meta["fps"], res is not None, res,
                        len(ref), lost))
        prev = img
    first = next((r["frame"] for r in rows if not r["found"]), None)
    return {"version": VERSION, "engine": "opencv-lk", "mode": kind,
            "video": video, "start": start, **meta, "frames": rows,
            "lostAt": first}


def check_numbers(radius, start, count) -> None:
    if not (math.isfinite(radius) and radius > 0):
        raise Refusal("--radius must be a number above 0")
    if start < 0:
        raise Refusal("--start must be 0 or more")
    if count is not None and count < 1:
        raise Refusal("--frames must be 1 or more")


def floats(text: str, n: int, what: str):
    try:
        v = [float(t) for t in text.split(",")]
    except ValueError:
        raise Refusal(f"{what} must be {n} numbers separated by commas")
    if len(v) != n:
        raise Refusal(f"{what} must be {n} numbers, got {len(v)}")
    if not all(math.isfinite(x) for x in v):
        raise Refusal(f"{what} must be finite numbers")
    return v


def main(argv=None) -> int:
    ap = Args()
    sub = ap.add_subparsers(dest="cmd", required=True)
    for name in ("point", "plane"):
        s = sub.add_parser(name)
        s.add_argument("video")
        s.add_argument("--start", type=int, default=0)
        s.add_argument("--frames", type=int, default=None)
        if name == "point":
            s.add_argument("--at", required=True)
            s.add_argument("--radius", type=float, default=32)
        else:
            s.add_argument("--quad", required=True)
    try:
        a = ap.parse_args(argv)
        if a.cmd == "point":
            init = floats(a.at, 2, "--at")
            out = run("point", a.video, init, a.radius, a.start, a.frames)
        else:
            init = floats(a.quad, 8, "--quad")
            out = run("plane", a.video, init, start=a.start,
                      count=a.frames)
    except Refusal as e:
        print(json.dumps({"error": str(e)}))
        return 2
    print(json.dumps(out))
    return 0


if __name__ == "__main__":
    sys.exit(main())
