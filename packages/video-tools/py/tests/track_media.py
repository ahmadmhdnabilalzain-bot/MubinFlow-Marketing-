"""A made clip for the tracker tests: a textured square that moves."""
import subprocess

import cv2
import numpy as np

W, H, N, FPS = 320, 240, 60, 30
SIDE = 56


def texture(seed: int = 3) -> np.ndarray:
    rng = np.random.default_rng(seed)
    t = rng.integers(40, 230, (SIDE, SIDE), dtype=np.uint8)
    return cv2.GaussianBlur(t, (3, 3), 0)


def centre(i: int):
    """Where the square's centre is at frame i (float, sub-pixel)."""
    return 70.0 + 3.1 * i, 120.0 + 28.0 * np.sin(i / 14.0)


def scene(i: int, cover=None, grow: float = 0.0) -> np.ndarray:
    bg = np.full((H, W), 118, np.uint8)
    cx, cy = centre(i)
    s = 1.0 + grow * i
    m = np.float32([[s, 0, cx - s * SIDE / 2], [0, s, cy - s * SIDE / 2]])
    moved = cv2.warpAffine(texture(), m, (W, H), flags=cv2.INTER_LINEAR,
                           borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    mask = cv2.warpAffine(np.full((SIDE, SIDE), 255, np.uint8), m, (W, H))
    img = np.where(mask > 127, moved, bg)
    if cover and cover[0] <= i < cover[1]:
        img[:, :] = 118
    return img


def write(path: str, cover=None, grow: float = 0.0) -> str:
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo",
           "-pix_fmt", "gray", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-c:v", "libx264", "-crf", "10", "-pix_fmt", "yuv420p", path]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(N):
        p.stdin.write(scene(i, cover, grow).tobytes())
    p.stdin.close()
    assert p.wait() == 0
    return path
