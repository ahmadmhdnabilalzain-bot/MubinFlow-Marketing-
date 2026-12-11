import io
import json
import os
import tempfile
import unittest
from contextlib import redirect_stdout

import numpy as np

import separate

RATE = 16000


def tone_file(path, hz_list):
    t = np.arange(RATE) / RATE
    x = sum(np.sin(2 * np.pi * hz * t) for hz in hz_list) * 4000
    separate.write_wav(path, np.stack([x, x], axis=1), RATE)


def rms(path):
    d, _ = separate.read_wav(path)
    return float(np.sqrt(np.mean(d ** 2)))


class StubSplit(unittest.TestCase):
    def test_bands_land_in_the_right_stem(self):
        with tempfile.TemporaryDirectory() as d:
            src = os.path.join(d, "mix.wav")
            tone_file(src, [200, 2000])
            buf = io.StringIO()
            with redirect_stdout(buf):
                separate.main([src, "--out", d, "--backend", "stub"])
            got = json.loads(buf.getvalue())
            self.assertAlmostEqual(rms(got["vocals"]), 2828, delta=60)
            self.assertAlmostEqual(rms(got["instrumental"]), 2828,
                                   delta=60)

    def test_music_only_leaves_vocals_silent(self):
        with tempfile.TemporaryDirectory() as d:
            src = os.path.join(d, "music.wav")
            tone_file(src, [200])
            paths = separate.stub_split(src, d)
            self.assertLess(rms(paths["vocals"]), 5)


class Classify(unittest.TestCase):
    def test_names_map_to_stems(self):
        got = separate.classify(["a_(Vocals)_m.wav",
                                 "a_(Instrumental)_m.wav"])
        self.assertEqual(sorted(got), ["instrumental", "vocals"])

    def test_missing_stem_stops(self):
        with self.assertRaises(SystemExit):
            separate.classify(["a_(Vocals)_m.wav"])


if __name__ == "__main__":
    unittest.main()
