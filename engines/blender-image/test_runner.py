import json
import os
import tempfile
import unittest
from types import SimpleNamespace as R

import runner


def manifest(root, stills=False):
    m = {"inputs": [{"path": f"{root}/in/a.mp4", "url": "u/a"}],
         "jobPath": f"{root}/job.json", "outDir": root,
         "raw": f"{root}/film.raw.mp4", "film": f"{root}/film.mp4",
         "stills": stills,
         "outputs": {"film": "u/film", "report": "u/report",
                     "status": "u/status", "stills": {}}}
    json.dump({"device": {"compositor": "GPU"}},
              open(f"{root}/job.json", "w"))
    return m


class Steps(unittest.TestCase):
    def test_fetch_inputs_writes_files(self):
        with tempfile.TemporaryDirectory() as d:
            paths = runner.fetch_inputs(manifest(d), lambda u: b"x")
            self.assertEqual(open(paths[0], "rb").read(), b"x")

    def test_gpu_failure_falls_back_to_cpu(self):
        with tempfile.TemporaryDirectory() as d:
            m = manifest(d)
            calls = []

            def run(cmd, **k):
                job = json.load(open(m["jobPath"]))
                calls.append(job["device"]["compositor"])
                if job["device"]["compositor"] == "GPU":
                    return R(returncode=1, stdout="", stderr="libEGL x")
                return R(returncode=0, stdout="", stderr="")
            out = runner.blender(m["jobPath"], run)
            self.assertEqual(calls, ["GPU", "CPU"])
            self.assertEqual(out["deviceUsed"], "CPU")

    def test_other_failure_is_reported_without_retry(self):
        with tempfile.TemporaryDirectory() as d:
            m = manifest(d)
            run = lambda c, **k: R(returncode=1, stdout="", stderr="bad")
            out = runner.blender(m["jobPath"], run)
            self.assertFalse(out["ok"])
            self.assertIn("bad", out["error"])

    def test_stamp_copies_streams_without_tags(self):
        seen = []
        runner.stamp("a", "b", lambda c, **k: seen.append(c) or
                     R(returncode=0))
        self.assertIn("-map_metadata", seen[0])
        self.assertIn("copy", seen[0])

    def test_work_runs_the_steps_in_order_and_uploads(self):
        with tempfile.TemporaryDirectory() as d:
            m = manifest(d)
            order = []

            def run(cmd, **k):
                order.append("ffmpeg" if cmd[0] == "ffmpeg" else "blender")
                return R(returncode=0, stdout="", stderr="")
            up = lambda url, path: order.append("up:" + url)
            st = runner.work(m, {"get": lambda u: b"x", "run": run,
                                 "up": up})
            self.assertTrue(st["ok"])
            self.assertEqual(order, ["blender", "ffmpeg", "up:u/film",
                                     "up:u/report"])

    def test_failed_blender_uploads_nothing(self):
        with tempfile.TemporaryDirectory() as d:
            m = manifest(d)
            run = lambda c, **k: R(returncode=1, stdout="", stderr="no")
            up = lambda url, path: self.fail("uploaded")
            st = runner.work(m, {"get": lambda u: b"x", "run": run,
                                 "up": up})
            self.assertFalse(st["ok"])


class Agent(unittest.TestCase):
    def test_requests_carry_a_named_agent(self):
        seen = []
        import urllib.request as u
        orig = u.urlopen
        u.urlopen = lambda req, timeout=0: seen.append(req) or R(
            read=lambda: b"", __enter__=lambda s: s, __exit__=lambda *a: 0)
        try:
            runner.put("https://x/y", b"1")
        finally:
            u.urlopen = orig
        self.assertEqual(seen[0].get_header("User-agent"), runner.UA)


class SelfStop(unittest.TestCase):
    def test_deletes_the_pod_with_its_own_key(self):
        seen = []
        env = {"RUNPOD_POD_ID": "p1", "RUNPOD_API_KEY": "k"}
        ok = runner.self_stop(env, lambda req, timeout: seen.append(req))
        self.assertTrue(ok)
        self.assertEqual(seen[0].get_method(), "DELETE")
        self.assertTrue(seen[0].full_url.endswith("/pods/p1"))

    def test_without_a_pod_id_it_does_nothing(self):
        self.assertFalse(runner.self_stop({}, lambda *a, **k: None))

    def test_the_limit_is_under_an_hour(self):
        self.assertLess(runner.LIMIT, 3600)


if __name__ == "__main__":
    unittest.main()
