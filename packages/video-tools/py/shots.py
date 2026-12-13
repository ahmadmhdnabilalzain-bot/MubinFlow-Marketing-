"""Shot list and thumbnail candidates, with PySceneDetect (BSD-3)."""
import os

import cv2
from scenedetect import ContentDetector, detect

WHERE = (0.25, 0.5, 0.75)


def sharpness(frame) -> float:
    grey = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    return float(cv2.Laplacian(grey, cv2.CV_64F).var())


def brightness(frame) -> float:
    return float(cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY).mean())


def score(sharp: float, light: float) -> float:
    """Sharp frames that are neither black nor blown out score high."""
    middle = 1.0 - abs(light - 128.0) / 128.0
    return round(min(sharp, 1000.0) / 1000.0 * 0.7 + middle * 0.3, 4)


def candidates(cap, shot: dict, out_dir: str | None) -> list:
    found = []
    span = shot["end"] - shot["start"]
    for w in WHERE:
        t = shot["start"] + span * w
        cap.set(cv2.CAP_PROP_POS_MSEC, t * 1000.0)
        ok, frame = cap.read()
        if not ok:
            continue
        s, b = sharpness(frame), brightness(frame)
        item = {"time": round(t, 3), "sharpness": round(s, 2),
                "brightness": round(b, 1), "score": score(s, b)}
        if out_dir:
            name = f"shot{shot['index']:03d}_{int(w * 100):02d}.jpg"
            path = os.path.join(out_dir, name)
            cv2.imwrite(path, frame)
            item["path"] = path
        found.append(item)
    return found


def detect_shots(video: str, threshold: float = 27.0,
                 min_len: float = 0.5, out_dir: str | None = None) -> dict:
    cap = cv2.VideoCapture(video)
    fps = cap.get(cv2.CAP_PROP_FPS) or 25.0
    frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    min_frames = max(1, int(round(min_len * fps)))
    scenes = detect(video, ContentDetector(
        threshold=threshold, min_scene_len=min_frames))
    duration = frames / fps
    if not scenes:
        spans = [(0.0, duration)]
    else:
        spans = [(a.seconds, b.seconds) for a, b in scenes]
    if out_dir:
        os.makedirs(out_dir, exist_ok=True)
    shots = []
    for i, (a, b) in enumerate(spans):
        shot = {"index": i, "start": round(a, 3), "end": round(b, 3)}
        shot["duration"] = round(b - a, 3)
        shot["thumbnails"] = candidates(cap, shot, out_dir)
        best = max(shot["thumbnails"], key=lambda c: c["score"],
                   default=None)
        shot["best"] = best["time"] if best else None
        shots.append(shot)
    cap.release()
    return {"fps": round(fps, 3), "duration": round(duration, 3),
            "shots": shots}
