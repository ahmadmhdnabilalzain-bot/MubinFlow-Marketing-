import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
import pytest

import sync_check
from media import tone
from talking import make_talking, pattern

JOB = Path(__file__).resolve().parents[1] / "sync_check.py"
MODEL = os.environ.get("VIDEO_TOOLS_FACE_MODEL", "")
live = pytest.mark.skipif(not os.path.exists(MODEL),
                          reason="VIDEO_TOOLS_FACE_MODEL not set")


def test_curve_peaks_at_the_true_lag():
    env = pattern()
    mouth = env + np.random.default_rng(1).normal(0, 0.03, len(env))
    sound = np.roll(env, 10)  # sound 10 frames (400 ms at 25 fps) late
    curve = sync_check.lag_curve(mouth, sound, 15)
    ms, r = sync_check.best_lag(curve, 25)
    assert abs(ms - 400) < 20 and r > 0.9


def test_missing_frames_are_skipped_not_zeroed():
    env = pattern()
    mouth = env.copy()
    mouth[20:40] = np.nan
    curve = sync_check.lag_curve(mouth, env, 5)
    assert dict(curve)[0] > 0.99


def test_too_few_pairs_give_no_correlation():
    a = np.full(30, np.nan)
    a[:5] = [0.1, 0.2, 0.1, 0.3, 0.2]
    assert sync_check.pearson(a, np.arange(30.0)) is None


def test_energy_is_per_frame_and_silence_is_none():
    rate = sync_check.AUDIO_RATE
    x = np.zeros(rate, dtype=np.float32)
    x[rate // 2:] = 0.5  # the second half of one second is loud
    e = sync_check.frame_energy(x, 10, 10)
    assert e[:5].max() == 0 and np.allclose(e[5:], 0.5, atol=1e-6)
    assert sync_check.frame_energy(np.zeros(0, np.float32), 10, 10) is None


def test_a_missing_file_is_a_refusal():
    r = subprocess.run([sys.executable, str(JOB), "/no/such.mp4"],
                       capture_output=True, text=True)
    assert r.returncode == 2
    assert "no such file" in json.loads(r.stdout)["error"]


@live
def test_no_face_gives_no_offset(tmp_path):
    f = str(tmp_path / "v.mp4")
    tone(str(tmp_path / "t.wav"), -12)
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i",
         "testsrc2=s=320x180:r=25:d=4", "-i", str(tmp_path / "t.wav"),
         "-pix_fmt", "yuv420p", "-shortest", f], check=True)
    m = sync_check.measure(f, MODEL)
    assert m["faceShare"] < 0.1 and m["audio"]["present"]


@live
def test_a_late_sound_is_found_late(tmp_path):
    ok = sync_check.measure(str(make_talking(tmp_path / "a.mp4", 0)), MODEL)
    late = sync_check.measure(
        str(make_talking(tmp_path / "b.mp4", 400)), MODEL)
    assert abs(ok["bestOffsetMs"]) < 60 and ok["bestCorrelation"] > 0.9
    assert abs(late["bestOffsetMs"] - 400) < 60
    assert late["correlationAtZero"] < 0.5
