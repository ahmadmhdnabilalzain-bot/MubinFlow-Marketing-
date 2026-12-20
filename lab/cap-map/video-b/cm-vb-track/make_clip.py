"""Make the proof clip: a textured van-sized patch drives a curve across
a 540x960 street-grey frame. Writes the clip and the true centre of the
patch in every frame (the answer the tracker is judged against)."""
import json
import subprocess
import sys

import cv2
import numpy as np

W, H, N, FPS = 540, 960, 60, 30
PW, PH = 120, 70


def patch() -> np.ndarray:
    rng = np.random.default_rng(11)
    g = cv2.GaussianBlur(rng.integers(30, 225, (PH, PW), dtype=np.uint8),
                         (3, 3), 0)
    img = cv2.merge([g, (g * 0.7).astype(np.uint8),
                     (255 - g // 2).astype(np.uint8)])
    cv2.rectangle(img, (0, 0), (PW - 1, PH - 1), (20, 20, 20), 3)
    return img


def centre(i: int):
    return 110 + 5.2 * i, 520 + 150 * np.sin(i / 17.0)


def frame(i: int, pat, cover) -> np.ndarray:
    img = np.full((H, W, 3), (112, 118, 122), np.uint8)
    for y in range(0, H, 60):
        cv2.line(img, (0, y), (W, y), (104, 110, 114), 1)
    if cover and cover[0] <= i < cover[1]:
        return img
    cx, cy = centre(i)
    m = np.float32([[1, 0, cx - PW / 2], [0, 1, cy - PH / 2]])
    moved = cv2.warpAffine(pat, m, (W, H), flags=cv2.INTER_LINEAR)
    mask = cv2.warpAffine(np.full((PH, PW), 255, np.uint8), m, (W, H))
    img[mask > 127] = moved[mask > 127]
    return img


def make(path: str, cover=None) -> None:
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo",
           "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-c:v", "libx264", "-crf", "12", "-pix_fmt", "yuv420p", path]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    pat = patch()
    for i in range(N):
        p.stdin.write(frame(i, pat, cover).tobytes())
    p.stdin.close()
    assert p.wait() == 0


if __name__ == "__main__":
    out = sys.argv[1]
    make(f"{out}/clip.mp4")
    make(f"{out}/clip-cover.mp4", cover=(40, 50))
    truth = [[round(float(v), 3) for v in centre(i)] for i in range(N)]
    json.dump({"width": W, "height": H, "fps": FPS, "centres": truth},
              open(f"{out}/truth.json", "w"))
