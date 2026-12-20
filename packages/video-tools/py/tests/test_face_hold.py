import subprocess
from pathlib import Path

import pytest

cv2 = pytest.importorskip("cv2")
skimage_data = pytest.importorskip("skimage.data")

import face_hold  # noqa: E402

ROOT = Path(__file__).resolve().parents[4]
PORTRAIT = ROOT / "lab/cap-map/video-a/portrait.png"
FOLDER = face_hold.model_dir()
READY = PORTRAIT.exists() and all(
    (Path(FOLDER) / n).exists() for n in face_hold.MODELS)
pytestmark = pytest.mark.skipif(not READY, reason="models or portrait")


def still(path, image, vf="null"):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-loop", "1",
                    "-framerate", "24", "-i", str(image), "-t", "2",
                    "-vf", f"scale=640:-2,{vf},format=yuv420p", str(path)],
                   check=True)
    return str(path)


def dists(out, i):
    return [f["distance"] for f in out["shots"][i]["frames"]]


def test_same_face_is_near_and_other_face_is_far(tmp_path):
    other = tmp_path / "o.png"
    cv2.imwrite(str(other), cv2.cvtColor(skimage_data.astronaut(),
                                         cv2.COLOR_RGB2BGR))
    same = still(tmp_path / "s.mp4", PORTRAIT, "eq=brightness=-0.15")
    diff = still(tmp_path / "d.mp4", other)
    out = face_hold.measure(str(PORTRAIT), [same, diff], FOLDER, 5, False)
    assert max(dists(out, 0)) < 0.3
    assert min(dists(out, 1)) > 0.637


def test_no_face_gives_no_distances(tmp_path):
    clip = str(tmp_path / "n.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi",
                    "-i", "testsrc2=s=320x180:r=24:d=2", "-pix_fmt",
                    "yuv420p", clip], check=True)
    out = face_hold.measure(str(PORTRAIT), [clip], FOLDER, 5, False)
    assert dists(out, 0) == [None] * 5


def test_missing_file_is_refused(tmp_path):
    with pytest.raises(ValueError):
        face_hold.measure(str(tmp_path / "x.png"), [], FOLDER, 3, False)


def test_missing_models_say_how_to_fetch(tmp_path):
    with pytest.raises(RuntimeError, match="fetch-models"):
        face_hold.load(str(tmp_path))
