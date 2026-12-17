"""Handler tests with stand-ins for the GPU and Blender."""
import asyncio
import base64
import threading
import tempfile
import unittest
from pathlib import Path

import blender_job
import handler


class FakeImage:
    def save(self, buf, fmt, **kw):
        buf.write(b"\x89PNG" + b"0" * 10)


class Dispatch(unittest.TestCase):
    def test_refusal_is_an_error_not_a_crash(self):
        r = handler.handle({"kind": "image", "prompt": ""},
                           ready=lambda: None)
        self.assertIn("refused", r["error"])

    def test_image_result_carries_provenance(self):
        def img(job):
            self.assertEqual(job["steps"], 9)
            return {"ok": True, "model": "m", "licence": "apache-2.0"}
        r = handler.handle({"kind": "image", "prompt": "x"},
                           image=img, ready=lambda: None)
        self.assertEqual(r["licence"], "apache-2.0")

    def test_worker_errors_come_back_as_text(self):
        def boom(job):
            raise RuntimeError("no gpu")
        r = handler.handle({"kind": "image", "prompt": "x"},
                           image=boom, ready=lambda: None)
        self.assertEqual(r["error"], "RuntimeError: no gpu")

    def test_missing_volume_is_said_plainly(self):
        with self.assertRaises(RuntimeError):
            handler.check_ready("/nonexistent-volume-for-test")

    def test_user_job_never_installs(self):
        with tempfile.TemporaryDirectory() as d:
            with self.assertRaises(RuntimeError) as c:
                handler.check_ready(d)
            self.assertIn("not set up", str(c.exception))
            r = handler.handle({"kind": "image", "prompt": "x"},
                               ready=lambda: handler.check_ready(d))
            self.assertIn("not set up", r["error"])
            self.assertFalse((Path(d) / "READY").exists())

    def test_setup_is_the_operators_step(self):
        with tempfile.TemporaryDirectory() as d:
            with self.assertRaises(RuntimeError):
                handler.run_setup(d, allowed=False)
            ran = []
            class P:
                returncode = 0
            def fake(cmd, env):
                ran.append(env["STUDIO_ROOT"])
                (Path(d) / "READY").write_text("x")
                return P()
            r = handler.run_setup(d, run=fake, allowed=True)
            self.assertEqual((r["already"], ran), (False, [d]))
            r = handler.run_setup(d, run=lambda *a, **k: 1 / 0,
                                  allowed=True)
            self.assertTrue(r["already"])

    def test_revision_is_pinned_in_setup_sh(self):
        from studio_jobs import REVISION
        text = (Path(__file__).parent / "setup.sh").read_text()
        self.assertIn(f'REVISION="{REVISION}"', text)


FILM_JOB = {"kind": "site-film", "site_b64": "dGFy", "width": 1280,
            "height": 720, "seconds": 8, "frames": 6}


class FilmThread(unittest.TestCase):
    def test_film_runs_off_the_event_loop(self):
        seen = {}
        def film(job):
            seen["thread"] = threading.current_thread()
            try:
                asyncio.get_running_loop()
                seen["loop"] = True
            except RuntimeError:
                seen["loop"] = False
            return {"ok": True}
        async def inside_loop():
            return handler.handle(FILM_JOB, film=film)
        r = asyncio.run(inside_loop())
        self.assertEqual(r, {"ok": True})
        self.assertFalse(seen["loop"])
        self.assertIsNot(seen["thread"], threading.current_thread())

    def test_film_errors_still_come_back_as_text(self):
        def film(job):
            raise RuntimeError("no chromium")
        r = handler.handle(FILM_JOB, film=film)
        self.assertEqual(r["error"], "RuntimeError: no chromium")


class BlenderResult(unittest.TestCase):
    def test_default_runner_uses_the_executable_inside(self):
        seen = []

        def fake(blender, scripts, job):
            seen.append(Path(blender))
            return Path(tempfile.mkdtemp()), 1, ""

        orig = blender_job.run
        blender_job.run = fake
        try:
            with self.assertRaises(Exception):
                handler.run_blender({"collect": "out"})
        finally:
            blender_job.run = orig
        self.assertEqual(seen[0], handler.ROOT / "blender" / "blender")
        self.assertEqual(handler.BLENDER_BIN, seen[0])

    def _work(self, files):
        d = Path(tempfile.mkdtemp())
        (d / "out").mkdir()
        for n, b in files.items():
            (d / "out" / n).write_bytes(b)
        return d

    def _job(self, **o):
        return {"kind": "blender", "script": "s.py", "args": [],
                "files": {}, "put_urls": {}, "collect": "out", **o}

    def test_frames_and_text_come_back(self):
        w = self._work({"frame_0001.png": b"png", "timing.json": b"{}",
                        "skip.bin": b"x"})
        r = handler.run_blender(self._job(),
                                run=lambda j: (w, 1.5, "ok"))
        names = [f["name"] for f in r["files"]]
        self.assertEqual(names, ["frame_0001.png", "timing.json"])
        self.assertEqual(base64.b64decode(r["files"][0]["data_b64"]),
                         b"png")
        self.assertEqual(r["files"][1]["text"], "{}")

    def test_glb_comes_back_as_binary(self):
        w = self._work({"model.glb": b"glTF\x00\xff"})
        r = handler.run_blender(self._job(), run=lambda j: (w, 1, ""))
        f = r["files"][0]
        self.assertEqual((f["name"], f["kind"]), ("model.glb", "binary"))
        self.assertEqual(base64.b64decode(f["data_b64"]), b"glTF\x00\xff")

    def test_glb_can_be_uploaded(self):
        w = self._work({"model.glb": b"glTF"})
        sent = []
        r = handler.run_blender(
            self._job(put_urls={"model.glb": "https://h/m"}),
            run=lambda j: (w, 1, ""), put=lambda u, d: sent.append(d))
        self.assertTrue(r["files"][0]["uploaded"])
        self.assertEqual(sent, [b"glTF"])

    def test_glb_over_20_mb_is_refused(self):
        w = self._work({"big.glb": b"x" * 20_000_001})
        with self.assertRaises(RuntimeError) as c:
            blender_job.collect(w, "out")
        self.assertIn("20 MB", str(c.exception))

    def test_put_urls_upload_instead_of_inline(self):
        w = self._work({"frame_0001.png": b"png"})
        sent = []
        r = handler.run_blender(
            self._job(put_urls={"frame_0001.png": "https://h/x"}),
            run=lambda j: (w, 1, ""), put=lambda u, d: sent.append(u))
        self.assertTrue(r["files"][0]["uploaded"])
        self.assertEqual(sent, ["https://h/x"])
        self.assertNotIn("data_b64", r["files"][0])

    def test_oversize_result_is_refused_in_words(self):
        w = self._work({"a.png": b"x" * 8_000_000})
        with self.assertRaises(RuntimeError) as c:
            handler.run_blender(self._job(), run=lambda j: (w, 1, ""))
        self.assertIn("put_urls", str(c.exception))

    def test_script_path_cannot_escape(self):
        with tempfile.TemporaryDirectory() as d:
            (Path(d) / "ok.py").write_text("")
            self.assertTrue(blender_job.script_path(d, "ok.py"))
            for bad in ("../x.py", "missing.py"):
                with self.assertRaises(ValueError):
                    blender_job.script_path(d, bad)

    def test_texture_dir_is_pointed_at_the_image(self):
        import json
        import os
        d = Path(tempfile.mkdtemp())
        (d / "job.json").write_text(json.dumps({"textureDir": "/c/x"}))
        os.environ["STUDIO_TEXTURE_DIR"] = "/app/assets"
        try:
            blender_job._texture_fix(d, {"job.json": ""})
        finally:
            del os.environ["STUDIO_TEXTURE_DIR"]
        self.assertEqual(json.loads((d / "job.json").read_text())
                         ["textureDir"], "/app/assets")


if __name__ == "__main__":
    unittest.main()


class Safety(unittest.TestCase):
    def test_upload_hosts_are_allowlisted_and_public(self):
        ok = lambda h, p: [(0, 0, 0, "", ("93.184.216.34", p))]
        private = lambda h, p: [(0, 0, 0, "", ("10.0.0.5", p))]
        u = "https://store.example/x"
        self.assertTrue(handler.put_allowed(u, ["store.example"], ok))
        self.assertFalse(handler.put_allowed(u, [], ok))
        self.assertFalse(handler.put_allowed(
            u, ["store.example"], private))
        self.assertFalse(handler.put_allowed(
            "http://store.example/x", ["store.example"], ok))
        self.assertFalse(handler.put_allowed(
            "https://other.example/x", ["store.example"], ok))

    def test_job_names_cannot_climb_out(self):
        import json
        import os
        d = Path(tempfile.mkdtemp())
        (d / "job.json").write_text(json.dumps(
            {"textureDir": "/x", "tex": "../../etc/passwd"}))
        os.environ["STUDIO_TEXTURE_DIR"] = "/app/assets"
        try:
            with self.assertRaises(ValueError):
                blender_job._texture_fix(d, {"job.json": ""})
        finally:
            del os.environ["STUDIO_TEXTURE_DIR"]


class TheKitIsInTheRepo(unittest.TestCase):
    """LEDGER 4jd: the agent brings its own tools; nothing is made by
    the lead outside the repository."""

    def test_the_gpu_scripts_and_recipes_are_committed(self):
        here = Path(__file__).resolve().parent
        root = here.parents[1]
        for f in ("setup.sh", "zimage.py", "blender_job.py", "handler.py",
                  "studio_jobs.py", "Dockerfile"):
            self.assertTrue((here / f).is_file(), f)
        for r in ("media-make.md", "media-render.md"):
            recipe = root / "skills/web-developer/library/tools" / r
            self.assertTrue(recipe.is_file(), r)

    def test_the_web_agent_reaches_them_through_its_own_tools(self):
        root = Path(__file__).resolve().parents[2]
        agent = (root / "agents/web-developer/agent.md").read_text()
        for tool in ("name: media_make", "name: media_render"):
            self.assertIn(tool, agent)
