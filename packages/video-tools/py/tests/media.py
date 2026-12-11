"""Make small test media: no files are kept in the repository."""
import subprocess
import wave

import numpy as np

RATE = 22050


def click_track(path: str, bpm: float = 120.0, secs: float = 16.0) -> list:
    """A click on every beat, louder on every fourth. Returns beat times."""
    y = np.zeros(int(RATE * secs), dtype=np.float32)
    gap = 60.0 / bpm
    times = []
    n = 0
    while n * gap < secs - 0.1:
        i = int(n * gap * RATE)
        amp = 0.9 if n % 4 == 0 else 0.4
        t = np.arange(1500) / RATE
        y[i:i + 1500] += amp * np.sin(2 * np.pi * 1000 * t) * \
            np.exp(-t * 60)
        times.append(round(n * gap, 3))
        n += 1
    pcm = (np.clip(y, -1, 1) * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(pcm.tobytes())
    return times


def three_shot_video(path: str, secs: float = 2.0) -> list:
    """Red, a moving test pattern, then black: two hard cuts."""
    src = [f"color=c=red:s=320x180:r=25:d={secs}",
           f"testsrc2=s=320x180:r=25:d={secs}",
           f"color=c=black:s=320x180:r=25:d={secs}"]
    cmd = ["ffmpeg", "-y", "-loglevel", "error"]
    for s in src:
        cmd += ["-f", "lavfi", "-i", s]
    cmd += ["-filter_complex", "concat=n=3:v=1:a=0", "-pix_fmt",
            "yuv420p", path]
    subprocess.run(cmd, check=True)
    return [secs, secs * 2]


def tone(path: str, db: float, secs: float = 4.0) -> None:
    """A steady 440 Hz tone at the given level (dB below full scale)."""
    gain = db + 18.06  # the sine source peaks at -18.06 dBFS
    expr = f"sine=f=440:d={secs}:sample_rate=48000"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi",
                    "-i", expr, "-af", f"volume={gain}dB", path], check=True)
