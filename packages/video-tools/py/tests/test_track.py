import json
import pathlib
import subprocess
import sys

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
