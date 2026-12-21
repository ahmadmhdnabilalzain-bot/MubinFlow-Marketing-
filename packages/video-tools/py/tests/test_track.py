import json
import pathlib
import subprocess
import sys

import numpy as np
import pytest

pytest.importorskip("cv2")
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
import track  # noqa: E402
import track_media as tm  # noqa: E402

PY = pathlib.Path(track.__file__)


def point(video, **kw):
    cx, cy = tm.centre(0)
    return track.run("point", video, [cx, cy], 40, **kw)


def test_point_stays_within_one_pixel(tmp_path):
    out = point(tm.write(str(tmp_path / "m.mp4")))
    assert out["lostAt"] is None and len(out["frames"]) == tm.N
    for r in out["frames"]:
        cx, cy = tm.centre(r["frame"])
        assert r["found"]
        assert abs(r["x"] - cx) < 1.0 and abs(r["y"] - cy) < 1.0, r


def test_lost_is_reported_and_never_invented(tmp_path):
    out = point(tm.write(str(tmp_path / "c.mp4"), cover=(30, 45)))
    rows = out["frames"]
    assert out["lostAt"] == 30
    assert all(r["found"] for r in rows[:30])
    for r in rows[30:]:
        assert not r["found"] and "x" not in r and "y" not in r
        assert r["reason"]


def test_plane_follows_a_growing_square(tmp_path):
    grow = 0.004
    vid = tm.write(str(tmp_path / "g.mp4"), grow=grow)
    cx, cy = tm.centre(0)
    h = tm.SIDE / 2
    quad = [cx - h, cy - h, cx + h, cy - h, cx + h, cy + h, cx - h, cy + h]
    out = track.run("plane", vid, quad)
    assert out["lostAt"] is None
    for r in out["frames"]:
        cx, cy = tm.centre(r["frame"])
        s = (1 + grow * r["frame"]) * tm.SIDE / 2
        want = [[cx - s, cy - s], [cx + s, cy - s], [cx + s, cy + s],
                [cx - s, cy + s]]
        for (gx, gy), (wx, wy) in zip(r["quad"], want):
            assert abs(gx - wx) < 2.0 and abs(gy - wy) < 2.0, r


def test_flat_region_is_refused_in_words(tmp_path):
    vid = tm.write(str(tmp_path / "f.mp4"))
    r = subprocess.run([sys.executable, str(PY), "point", vid,
                        "--at", "250,30", "--radius", "10"],
                       capture_output=True, text=True)
    assert r.returncode == 2
    assert "trackable corners" in json.loads(r.stdout)["error"]


def test_bad_numbers_are_refused_in_words(tmp_path):
    vid = tm.write(str(tmp_path / "b.mp4"))
    r = subprocess.run([sys.executable, str(PY), "plane", vid,
                        "--quad", "1,2,3"], capture_output=True, text=True)
    assert r.returncode == 2
    assert "8 numbers" in json.loads(r.stdout)["error"]


def refused(args, word):
    r = subprocess.run([sys.executable, str(PY), *args],
                       capture_output=True, text=True)
    assert r.returncode == 2, (args, r.stderr[-300:])
    assert word in json.loads(r.stdout.strip().splitlines()[-1])["error"]


def test_numbers_that_are_not_numbers_are_refused_in_words(tmp_path):
    vid = tm.write(str(tmp_path / "n.mp4"))
    at = ["--at", "70,120"]
    refused(["point", vid, "--at", "nan,nan"], "finite")
    refused(["point", vid, "--at", "inf,5"], "finite")
    refused(["point", vid, *at, "--radius", "-5"], "radius")
    refused(["point", vid, *at, "--radius", "nan"], "radius")
    refused(["point", vid, *at, "--start", "-3"], "start")
    refused(["point", vid, *at, "--frames", "0"], "frames")
    refused(["point", vid, *at, "--start", "abc"], "--start")
    refused(["plane", vid, "--quad", "nan,1,2,3,4,5,6,7"], "finite")


def test_a_plane_start_quad_must_be_a_real_quad(tmp_path):
    vid = tm.write(str(tmp_path / "q.mp4"))
    cx, cy = tm.centre(0)
    h = tm.SIDE / 2
    bowtie = [cx - h, cy - h, cx + h, cy - h, cx - h, cy + h, cx + h, cy + h]
    refused(["plane", vid, "--quad", ",".join(map(str, bowtie))], "order")
    flat = [cx, cy] * 4
    refused(["plane", vid, "--quad", ",".join(map(str, flat))], "order")


def test_the_clip_is_read_a_frame_at_a_time(tmp_path):
    import tracemalloc
    vid = tm.write(str(tmp_path / "m.mp4"))
    tracemalloc.start()
    out = point(vid)
    peak = tracemalloc.get_traced_memory()[1]
    tracemalloc.stop()
    assert len(out["frames"]) == tm.N
    assert peak < tm.N * tm.W * tm.H / 4, peak


SQUARE = np.array([[0, 0], [100, 0], [100, 100], [0, 100]], np.float32)


def test_sane_refuses_a_mirrored_quad():
    mirrored = SQUARE[[1, 0, 3, 2]]  # left and right swapped: a reflection
    assert track.convex(mirrored) and track.area(mirrored) == 10000
    assert not track.sane(SQUARE, mirrored)
    assert not track.sane(SQUARE[::-1], SQUARE)


def test_sane_still_accepts_a_moved_scaled_or_turned_quad():
    assert track.sane(SQUARE, SQUARE * 1.3 + 20)
    turned = SQUARE[[1, 2, 3, 0]]  # same shape, other first corner
    assert track.sane(SQUARE, turned)
    assert track.sane(SQUARE[::-1], SQUARE[::-1] * 0.8)
