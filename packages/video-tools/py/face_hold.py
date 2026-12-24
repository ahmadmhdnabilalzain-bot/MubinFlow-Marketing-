"""Face hold: how far the face in each shot sits from a reference.

Usage:
  python face_hold.py measure <reference.png> <video>... [--samples N]
      [--split] [--models DIR]
  python face_hold.py fetch-models [--models DIR]

Each video is one shot, or with --split it is cut into shots first
(PySceneDetect). Frames are sampled across each shot, the largest
face in a frame is embedded, and the distance to the reference face
is one minus the cosine of the two embeddings. This file only measures;
the thresholds and verdicts live in src/face-hold.ts.

Models (not stored in git; see NOTICE): YuNet face detector (MIT) and
SFace face embedder (Apache-2.0), both from the OpenCV model zoo.
Exit 0 on success (last stdout line is JSON), 2 on a refusal with
{"error": "..."}.
"""
import argparse
import hashlib
import json
import os
import sys
import urllib.request

import cv2
import numpy as np

VERSION = 1
DETECT_SCORE = 0.8
HF = "https://huggingface.co/opencv"
MODELS = {
    "yunet.onnx": (
        f"{HF}/face_detection_yunet/resolve/main/"
        "face_detection_yunet_2023mar.onnx",
        "8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4",
        "MIT"),
    "sface.onnx": (
        f"{HF}/face_recognition_sface/resolve/main/"
        "face_recognition_sface_2021dec.onnx",
        "0ba9fbfa01b5270c96627c4ef784da859931e02f04419c829e83484087c34e79",
        "Apache-2.0"),
}


def model_dir(given=None) -> str:
    return given or os.environ.get("VIDEO_TOOLS_FACE_MODELS") or \
        os.path.expanduser("~/.cache/video-tools/faces")


def fetch_models(folder: str) -> dict:
    os.makedirs(folder, exist_ok=True)
    got = {}
    for name, (url, sha, licence) in MODELS.items():
        path = os.path.join(folder, name)
        if not os.path.exists(path):
            urllib.request.urlretrieve(url, path)
        digest = hashlib.sha256(open(path, "rb").read()).hexdigest()
        if digest != sha:
            os.remove(path)
            raise RuntimeError(f"{name}: checksum differs, removed")
        got[name] = licence
    return {"models": got, "folder": folder}


def load(folder: str):
    paths = [os.path.join(folder, n) for n in MODELS]
    if not all(os.path.exists(p) for p in paths):
        raise RuntimeError(
            f"face models not in {folder}: run fetch-models first")
    det = cv2.FaceDetectorYN.create(paths[0], "", (320, 320), DETECT_SCORE)
    return det, cv2.FaceRecognizerSF.create(paths[1], "")


def faces_in(det, img) -> np.ndarray:
    h, w = img.shape[:2]
    det.setInputSize((w, h))
    _, rows = det.detect(img)
    return np.zeros((0, 15), np.float32) if rows is None else rows


def embed(det, rec, img):
    """(embedding or None, number of faces) for the largest face."""
    rows = faces_in(det, img)
    if len(rows) == 0:
        return None, 0
    big = rows[int(np.argmax(rows[:, 2] * rows[:, 3]))]
    return rec.feature(rec.alignCrop(img, big)), len(rows)


def distance(rec, a, b) -> float:
    return round(1.0 - float(rec.match(a, b, cv2.FaceRecognizerSF_FR_COSINE)),
                 4)


def clip_info(path: str):
    cap = cv2.VideoCapture(path)
    fps = cap.get(cv2.CAP_PROP_FPS) or 0.0
    frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    if not cap.isOpened() or fps <= 0 or frames <= 0:
        raise ValueError(f"cannot read video: {path}")
    return cap, fps, frames


def spans(path: str, split: bool, fps: float, frames: int) -> list:
    if not split:
        return [(0.0, frames / fps)]
    import shots
    return [(s["start"], s["end"])
            for s in shots.detect_shots(path)["shots"]]


def sample(cap, fps, frames, span, n) -> list:
    """Frames at the middle of n equal parts of the span."""
    out = []
    for i in range(n):
        t = span[0] + (span[1] - span[0]) * (i + 0.5) / n
        cap.set(cv2.CAP_PROP_POS_FRAMES, min(frames - 1, int(t * fps)))
        ok, img = cap.read()
        if ok:
            out.append((round(t, 3), img))
    return out


def measure_shot(det, rec, ref, cap, fps, frames, span, n) -> dict:
    rows = []
    for t, img in sample(cap, fps, frames, span, n):
        emb, _ = embed(det, rec, img)
        rows.append({"time": t, "found": emb is not None,
                     "distance": None if emb is None
                     else distance(rec, ref, emb)})
    return {"start": round(span[0], 3), "end": round(span[1], 3),
            "frames": rows}


def measure(reference: str, videos: list, folder: str, n: int,
            split: bool) -> dict:
    for p in [reference, *videos]:
        if not os.path.exists(p):
            raise ValueError(f"no such file: {p}")
    img = cv2.imread(reference)
    if img is None:
        raise ValueError(f"cannot read image: {reference}")
    det, rec = load(folder)
    ref, count = embed(det, rec, img)
    out = {"engine": "opencv-sface", "detectScore": DETECT_SCORE,
           "reference": {"file": reference, "faces": count}, "shots": []}
    for path in videos:
        cap, fps, frames = clip_info(path)
        for span in spans(path, split, fps, frames):
            row = {"file": path, "index": len(out["shots"])}
            if ref is None:
                row.update(start=span[0], end=span[1], frames=[])
            else:
                row.update(measure_shot(det, rec, ref, cap, fps, frames,
                                        span, n))
            out["shots"].append(row)
        cap.release()
    return out


def pair_faces(det, rec, refs: list, img) -> list:
    """Each face of a frame paired with one sheet, the closest pair first.
    Only the largest faces are paired, as many as there are sheets: smaller
    ones are background. Returns (sheet index, distance) pairs."""
    rows = faces_in(det, img)
    big = sorted(rows, key=lambda r: -r[2] * r[3])[:len(refs)]
    embs = [rec.feature(rec.alignCrop(img, r)) for r in big]
    pairs = sorted((distance(rec, ref, e), i, j)
                   for i, ref in enumerate(refs)
                   for j, e in enumerate(embs))
    used_ref, used_face, out = set(), set(), []
    for d, i, j in pairs:
        if i not in used_ref and j not in used_face:
            used_ref.add(i)
            used_face.add(j)
            out.append((i, d))
    return out


def measure_cast(references: list, video: str, folder: str, n: int) -> dict:
    for p in [*references, video]:
        if not os.path.exists(p):
            raise ValueError(f"no such file: {p}")
    det, rec = load(folder)
    refs, faces = [], []
    for p in references:
        img = cv2.imread(p)
        if img is None:
            raise ValueError(f"cannot read image: {p}")
        emb, count_ = embed(det, rec, img)
        refs.append(emb)
        faces.append(count_)
    out = {"engine": "opencv-sface", "file": video, "referenceFaces": faces,
           "frames": []}
    if any(f != 1 for f in faces):
        return out
    cap, fps, frames = clip_info(video)
    for t, img in sample(cap, fps, frames, (0.0, frames / fps), n):
        out["frames"].append({"time": t, "pairs": [
            {"sheet": i, "distance": d}
            for i, d in pair_faces(det, rec, refs, img)]})
    cap.release()
    return out


def count(reference: str, folder: str) -> dict:
    """How many faces one picture shows (the speaker must show one)."""
    img = cv2.imread(reference)
    if img is None:
        raise ValueError(f"cannot read image: {reference}")
    det, _ = load(folder)
    return {"engine": "opencv-sface", "file": reference,
            "faces": len(faces_in(det, img))}


def main() -> int:
    p = argparse.ArgumentParser()
    sub = p.add_subparsers(dest="cmd", required=True)
    m = sub.add_parser("measure")
    m.add_argument("reference")
    m.add_argument("videos", nargs="+")
    m.add_argument("--samples", type=int, default=7)
    m.add_argument("--split", action="store_true")
    m.add_argument("--models")
    g = sub.add_parser("cast")
    g.add_argument("video")
    g.add_argument("references", nargs="+")
    g.add_argument("--samples", type=int, default=7)
    g.add_argument("--models")
    c = sub.add_parser("count")
    c.add_argument("reference")
    c.add_argument("--models")
    f = sub.add_parser("fetch-models")
    f.add_argument("--models")
    a = p.parse_args()
    try:
        folder = model_dir(a.models)
        if a.cmd == "fetch-models":
            out = fetch_models(folder)
        elif a.cmd == "cast":
            out = measure_cast(a.references, a.video, folder, a.samples)
        elif a.cmd == "count":
            out = count(a.reference, folder)
        else:
            out = measure(a.reference, a.videos, folder, a.samples,
                          a.split)
    except (ValueError, RuntimeError, OSError) as e:
        print(json.dumps({"error": str(e)}))
        return 2
    out["version"] = VERSION
    print(json.dumps(out))
    return 0


if __name__ == "__main__":
    sys.exit(main())
