import json
import subprocess
import sys
from pathlib import Path

import pytest

import beats
import loudness
import shots
from media import click_track, three_shot_video, tone

JOB = Path(__file__).resolve().parents[1] / "video_job.py"


def test_shots_find_both_cuts(tmp_path):
    video = str(tmp_path / "v.mp4")
    cuts = three_shot_video(video)
    out = shots.detect_shots(video, out_dir=str(tmp_path / "t"))
    assert len(out["shots"]) == 3
    starts = [s["start"] for s in out["shots"][1:]]
    for got, want in zip(starts, cuts):
        assert abs(got - want) < 0.1
    for s in out["shots"]:
        assert s["best"] is not None
        assert all(Path(c["path"]).exists() for c in s["thumbnails"])


def test_moving_pattern_beats_flat_colour_for_thumbnail(tmp_path):
    video = str(tmp_path / "v.mp4")
    three_shot_video(video)
    out = shots.detect_shots(video)
    scores = [max(c["score"] for c in s["thumbnails"])
              for s in out["shots"]]
    assert scores[1] > scores[0]


def test_beats_match_the_click_track(tmp_path):
    wav = str(tmp_path / "c.wav")
    truth = click_track(wav, bpm=120.0)
    out = beats.beat_grid(wav)
    assert abs(out["bpm"] - 120.0) < 3.0 or abs(out["bpm"] - 60.0) < 3.0
    near = [min(abs(b - t) for t in truth) for b in out["beats"]]
    assert max(near) < 0.08
    assert out["downbeats"]
    assert set(out["downbeats"]) <= set(out["beats"])


def test_loudness_reads_a_known_tone(tmp_path):
    wav = str(tmp_path / "t.wav")
    tone(wav, -19.3)
    out = loudness.report(wav, ["youtube"])
    # A -19.3 dBFS sine reads about -23 LUFS.
    assert abs(out["measured"]["integrated"] - (-23.0)) < 0.5
    yt = out["platforms"][0]
    assert yt["status"] == "gain-only"
    assert yt["gainDb"] > 7.0
    near = str(tmp_path / "n.wav")
    tone(near, -10.3)
    assert loudness.report(near, ["tiktok"])["platforms"][0]["status"] == "ok"


def test_loudness_flags_a_peak_problem(tmp_path):
    wav = str(tmp_path / "t.wav")
    tone(wav, -1.0)
    out = loudness.report(wav, ["youtube"])
    assert out["platforms"][0]["gainDb"] < 0


def test_unknown_platform_refused(tmp_path):
    wav = str(tmp_path / "t.wav")
    tone(wav, -20.0)
    with pytest.raises(ValueError):
        loudness.report(wav, ["nowhere"])


def test_cli_refusal_is_exit_two(tmp_path):
    r = subprocess.run([sys.executable, str(JOB), "beats",
                        str(tmp_path / "missing.wav")],
                       capture_output=True, text=True)
    assert r.returncode == 2
    assert "no such file" in json.loads(r.stdout)["error"]
