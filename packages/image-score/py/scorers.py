"""Scorers. Each returns numbers in 0..10 or None. Orders, never passes."""
import numpy as np
from PIL import Image


def _grey(img):
    return np.asarray(img.convert("L"), dtype=np.float64)


def _sharpness(g):
    lap = (-4 * g[1:-1, 1:-1] + g[:-2, 1:-1] + g[2:, 1:-1]
           + g[1:-1, :-2] + g[1:-1, 2:])
    return float(lap.var())


def _colourfulness(img):
    a = np.asarray(img.convert("RGB"), dtype=np.float64)
    rg = a[..., 0] - a[..., 1]
    yb = 0.5 * (a[..., 0] + a[..., 1]) - a[..., 2]
    return float(np.hypot(rg.std(), yb.std())
                 + 0.3 * np.hypot(rg.mean(), yb.mean()))


def _scale(x, lo, hi):
    return float(np.clip((x - lo) / (hi - lo), 0.0, 1.0))


def heuristic(path, prompt=None):
    """Plain image statistics. Not a model; no prompt-fit."""
    img = Image.open(path)
    g = _grey(img.resize((256, 256)))
    parts = [
        _scale(_sharpness(g), 5.0, 400.0),
        _scale(float(g.std()), 15.0, 70.0),
        _scale(_colourfulness(img.resize((256, 256))), 10.0, 80.0),
        1.0 - _scale(abs(float(g.mean()) - 128.0), 40.0, 120.0),
    ]
    return {"aesthetic": round(10 * sum(parts) / len(parts), 2),
            "fit": None}


_IR = {}


def imagereward(path, prompt=None):
    """Prompt-fit after ImageReward (Apache-2.0 code and weights).
    Needs requirements-model.txt and downloaded weights."""
    import ImageReward as RM  # type: ignore
    if "m" not in _IR:
        _IR["m"] = RM.load("ImageReward-v1.0")
    raw = float(_IR["m"].score(prompt or "", path))
    return {"aesthetic": None,
            "fit": round(10 * _scale(raw, -2.0, 2.0), 2)}


def aesthetic(path, prompt=None):
    """Aesthetic head over CLIP ViT-L/14. Falls back to the statistics
    scorer, and says so, when the weights or packages are absent."""
    import aesthetic as head
    try:
        if not head.head_available():
            raise FileNotFoundError("weights-absent")
        raw = head.score(path)
    except (FileNotFoundError, ImportError) as e:
        why = "weights-absent" if isinstance(
            e, FileNotFoundError) else "packages-absent"
        return {**heuristic(path), "scorer": "heuristic",
                "fallback": why}
    return {"aesthetic": round(float(np.clip(raw, 0.0, 10.0)), 2),
            "fit": None}


SCORERS = {"heuristic": heuristic, "imagereward": imagereward,
           "aesthetic": aesthetic}
