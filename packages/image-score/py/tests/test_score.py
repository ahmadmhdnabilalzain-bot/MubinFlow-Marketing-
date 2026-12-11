import json
import os
import sys
import tempfile
import unittest

import numpy as np
from PIL import Image

HERE = os.path.dirname(__file__)
sys.path.insert(0, os.path.join(HERE, ".."))
from score import run  # noqa: E402

RECORDED = os.path.join(HERE, "..", "..", "tests", "recorded.json")


def fixtures(d):
    rng = np.random.default_rng(7)
    flat = np.full((128, 128, 3), 128, np.uint8)
    noise = rng.integers(0, 256, (128, 128, 3), dtype=np.uint8)
    grad = np.zeros((128, 128, 3), np.uint8)
    grad[..., 0] = np.linspace(20, 235, 128, dtype=np.uint8)[None, :]
    grad[..., 2] = np.linspace(235, 20, 128, dtype=np.uint8)[:, None]
    grad[::16] = 255
    paths = {}
    for name, arr in (("flat", flat), ("noise", noise), ("grad", grad)):
        paths[name] = os.path.join(d, name + ".png")
        Image.fromarray(arr).save(paths[name])
    return paths


class ScoreTests(unittest.TestCase):
    def test_recorded(self):
        with tempfile.TemporaryDirectory() as d:
            p = fixtures(d)
            got = run([p[k] for k in sorted(p)], "heuristic", None)
        want = json.load(open(RECORDED))
        for r, w in zip(got["results"], want["results"]):
            self.assertAlmostEqual(r["aesthetic"], w["aesthetic"], 1)
            self.assertIsNone(r["fit"])

    def test_flat_scores_below_detailed(self):
        with tempfile.TemporaryDirectory() as d:
            p = fixtures(d)
            r = {x["file"]: x["aesthetic"] for x in
                 run(list(p.values()), "heuristic", None)["results"]}
        self.assertLess(r[p["flat"]], r[p["grad"]])

    def test_bad_file_is_reported_not_raised(self):
        r = run(["/nonexistent.png"], "heuristic", None)["results"][0]
        self.assertIsNone(r["aesthetic"])
        self.assertIn("error", r)


if __name__ == "__main__":
    unittest.main()
