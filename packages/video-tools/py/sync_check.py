"""Lip-sync measure: mouth opening per frame against speech energy.

Usage:
  python sync_check.py <video> [--model FILE] [--max-lag SECONDS]
Exit 0 on success (last stdout line is JSON), 2 on a refusal with
{"error": "..."}. This file only measures; the verdict and its named
thresholds live in src/sync-check.ts.

Licences, checked on 20 December 2026 before this was added:
- MediaPipe (https://github.com/google/mediapipe): Apache-2.0, code.
- face_landmarker.task: face detector, FaceMesh V2 and blendshape
  models; Google's model cards for FaceMesh V2 and Blendshape V2 say
  "Licensed under Apache License, Version 2.0". The weights are not in
  this repository: fetch them as py/requirements-sync.txt says.
- OpenCV (opencv-contrib-python, Apache-2.0) reads the frames.
"""
import argparse
import json
import os
import subprocess
import sys

import numpy as np

VERSION = 1
AUDIO_RATE = 16000
# Speech sits in this band; it keeps a hum or a hiss out of the energy.
SPEECH_BAND = "highpass=f=100,lowpass=f=4000"
MAX_LAG_S = 0.6
MAX_SECONDS = 120.0
CROP_PX = 384
# The tracked window is this many face widths across.
ROI_SCALE = 3.0
# With no face, look again only every this many frames.
SEARCH_EVERY = 5
MIN_PAIRS = 10
# FaceMesh points: inner lips, outer eye corners.
UPPER_LIP, LOWER_LIP, EYE_A, EYE_B = 13, 14, 33, 263


class Refusal(Exception):
    pass


def load_landmarker(model):
    from mediapipe.tasks.python import BaseOptions, vision
    path = model or os.environ.get("VIDEO_TOOLS_FACE_MODEL", "")
    if not path or not os.path.exists(path):
        raise Refusal("no face model: set VIDEO_TOOLS_FACE_MODEL or pass "
                      "--model (see py/requirements-sync.txt)")
    opts = vision.FaceLandmarkerOptions(
        base_options=BaseOptions(model_asset_path=path))
    return vision.FaceLandmarker.create_from_options(opts)


def detect(lm, bgr, box):
    """Landmarks in frame pixels for a (x, y, w, h) window, or None."""
    import cv2
    import mediapipe as mp
    x, y, w, h = box
    crop = bgr[y:y + h, x:x + w]
    k = CROP_PX / max(w, h)
    crop = cv2.resize(crop, (round(w * k), round(h * k)),
                      interpolation=cv2.INTER_CUBIC)
    img = mp.Image(image_format=mp.ImageFormat.SRGB,
                   data=cv2.cvtColor(crop, cv2.COLOR_BGR2RGB))
    found = lm.detect(img).face_landmarks
    if not found:
        return None
    pts = np.array([[p.x * w + x, p.y * h + y] for p in found[0]])
    return pts


def windows(width, height):
    """Whole frame, then squares of half and a third of the height."""
    yield (0, 0, width, height)
    for div in (2, 3):
        side = height // div
        step = max(side // 2, 1)
        for y in range(0, height - side + 1, step):
            for x in range(0, width - side + 1, step):
                yield (x, y, side, side)


def span(pts):
    return pts.max(axis=0) - pts.min(axis=0)


def roi_box(pts, width, height):
    """Square window around the face, kept inside the frame."""
    side = int(min(max(ROI_SCALE * span(pts)[0], 96), width, height))
    cx, cy = pts.mean(axis=0)
    x = int(min(max(cx - side / 2, 0), width - side))
    y = int(min(max(cy - side / 2, 0), height - side))
    return (x, y, side, side)


def opening(pts):
    """Inner-lip gap over the distance between the outer eye corners."""
    gap = np.linalg.norm(pts[UPPER_LIP] - pts[LOWER_LIP])
    return float(gap / np.linalg.norm(pts[EYE_A] - pts[EYE_B]))


class Tracker:
    """Find the largest face, then follow it in a window around it."""

    def __init__(self, lm):
        self.lm = lm
        self.box = None
        self.idle = 0

    def _search(self, bgr):
        h, w = bgr.shape[:2]
        best = None
        for box in windows(w, h):
            pts = detect(self.lm, bgr, box)
            if pts is not None and (best is None or
                                    span(pts)[0] > span(best)[0]):
                best = pts
        return best

    def mouth(self, bgr):
        h, w = bgr.shape[:2]
        pts = detect(self.lm, bgr, self.box) if self.box else None
        if pts is None and self.idle % SEARCH_EVERY == 0:
            pts = self._search(bgr)
        if pts is None:
            self.box, self.idle = None, self.idle + 1
            return None
        self.box, self.idle = roi_box(pts, w, h), 0
        return opening(pts)


def read_mouth(path, lm):
    """(fps, mouth opening per frame, None where no face was found)."""
    import cv2
    cap = cv2.VideoCapture(path)
    fps = cap.get(cv2.CAP_PROP_FPS)
    if not cap.isOpened() or not fps or fps < 1:
        raise Refusal(f"cannot read frames from {path}")
    tracker, out = Tracker(lm), []
    while len(out) < MAX_SECONDS * fps:
        ok, bgr = cap.read()
        if not ok:
            break
        out.append(tracker.mouth(bgr))
    cap.release()
    if not out:
        raise Refusal(f"no frames in {path}")
    return fps, out


def read_audio(path):
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar",
           str(AUDIO_RATE), "-af", SPEECH_BAND, "-f", "f32le", "-"]
    raw = subprocess.run(cmd, capture_output=True).stdout
    return np.frombuffer(raw, dtype="<f4")


def frame_energy(samples, fps, count):
    """RMS of the sound shown with each frame; None with no sound."""
    if samples.size == 0:
        return None
    edges = np.round(np.arange(count + 1) / fps * AUDIO_RATE).astype(int)
    sq = np.concatenate([[0.0], np.cumsum(samples.astype(np.float64) ** 2)])
    hi = np.minimum(edges[1:], samples.size)
    lo = np.minimum(edges[:-1], samples.size)
    return np.sqrt((sq[hi] - sq[lo]) / np.maximum(hi - lo, 1))


def pearson(a, b):
    ok = ~(np.isnan(a) | np.isnan(b))
    if ok.sum() < MIN_PAIRS or a[ok].std() == 0 or b[ok].std() == 0:
        return None
    return float(np.corrcoef(a[ok], b[ok])[0, 1])


def lag_curve(mouth, energy, max_lag):
    """r for each lag k: mouth[t] against energy[t + k] (k > 0 is
    sound later than the mouth)."""
    out = []
    for k in range(-max_lag, max_lag + 1):
        m = mouth[max(0, -k):len(mouth) - max(0, k)]
        e = energy[max(0, k):len(energy) - max(0, -k)]
        out.append((k, pearson(m, e)))
    return out


def best_lag(curve, fps):
    """Best lag in milliseconds, refined between frames, and its r."""
    scored = [(r, k) for k, r in curve if r is not None]
    if not scored:
        return None, None
    r0, k0 = max(scored)
    by = dict(curve)
    lo, hi = by.get(k0 - 1), by.get(k0 + 1)
    shift = 0.0
    if lo is not None and hi is not None and lo - 2 * r0 + hi < 0:
        shift = 0.5 * (lo - hi) / (lo - 2 * r0 + hi)
    return (k0 + shift) / fps * 1000.0, r0


def facts(series, fps, samples):
    """What was seen and heard, before any offset is looked for."""
    mouth = np.array([np.nan if v is None else v for v in series])
    seen = ~np.isnan(mouth)
    peak = float(np.abs(samples).max()) if samples.size else 0.0
    spread = 0.0
    if seen.sum():
        lo, hi = np.percentile(mouth[seen], (5, 95))
        spread = float(hi - lo)
    return mouth, {
        "version": VERSION, "fps": fps, "frames": len(mouth),
        "faceFrames": int(seen.sum()), "faceShare": float(seen.mean()),
        "audio": {"present": samples.size > 0,
                  "peakDb": 20 * float(np.log10(max(peak, 1e-10)))},
        "mouthSpread": spread, "correlationAtZero": None,
        "bestOffsetMs": None, "bestCorrelation": None, "curve": []}


def measure(path, model=None, max_lag_s=MAX_LAG_S):
    lm = load_landmarker(model)
    try:
        fps, series = read_mouth(path, lm)
    finally:
        lm.close()
    samples = read_audio(path)
    mouth, res = facts(series, fps, samples)
    energy = frame_energy(samples, fps, len(mouth))
    if energy is None:
        return res
    curve = lag_curve(mouth, energy, int(max_lag_s * fps))
    res["correlationAtZero"] = dict(curve).get(0)
    res["bestOffsetMs"], res["bestCorrelation"] = best_lag(curve, fps)
    res["curve"] = [{"offsetMs": k / fps * 1000.0, "correlation": r}
                    for k, r in curve]
    return res


def main(argv):
    p = argparse.ArgumentParser()
    p.add_argument("video")
    p.add_argument("--model")
    p.add_argument("--max-lag", type=float, default=MAX_LAG_S)
    a = p.parse_args(argv)
    try:
        if not os.path.exists(a.video):
            raise Refusal(f"no such file: {a.video}")
        print(json.dumps(measure(a.video, a.model, a.max_lag)))
    except Refusal as e:
        print(json.dumps({"error": str(e)}))
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
