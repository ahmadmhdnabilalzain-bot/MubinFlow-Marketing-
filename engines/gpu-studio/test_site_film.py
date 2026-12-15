"""site-film tests: safe unpacking, the answer shape, the budget, the
request guard and the handler wiring. No browser, no GPU, no network
beyond 127.0.0.1."""
import base64
import io
import tarfile
import tempfile
import unittest
import urllib.request
from pathlib import Path

import handler
import site_film
import site_tar


def make_tar(entries):
    """entries: (name, bytes | None for a dir | TarInfo override)."""
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w:gz") as t:
        for name, data in entries:
            if isinstance(data, tarfile.TarInfo):
                data.name = name
                t.addfile(data)
            elif data is None:
                i = tarfile.TarInfo(name)
                i.type = tarfile.DIRTYPE
                t.addfile(i)
            else:
                i = tarfile.TarInfo(name)
                i.size = len(data)
                t.addfile(i, io.BytesIO(data))
    return buf.getvalue()


def special(kind, link=""):
    i = tarfile.TarInfo("x")
    i.type, i.linkname = kind, link
    return i


class Extract(unittest.TestCase):
    def unpack(self, entries):
        with tempfile.TemporaryDirectory() as d:
            n = site_tar.extract_site(make_tar(entries), d)
            return n, sorted(str(p.relative_to(d))
                             for p in Path(d).rglob("*"))

    def test_plain_site(self):
        n, got = self.unpack([("index.html", b"<p>"), ("a", None),
                              ("./a/app.js", b"1")])
        self.assertEqual(n, 3)
        self.assertEqual(got, ["a", "a/app.js", "index.html"])

    def test_dot_folder_entry_is_fine(self):
        n, got = self.unpack([(".", None), ("./index.html", b"x")])
        self.assertEqual(got, ["index.html"])

    def test_unsafe_paths_are_refused(self):
        for name in ("/etc/x", "../x", "a/../../x", "a\\b", ""):
            with self.assertRaises(site_tar.TarRefused, msg=name):
                self.unpack([(name, b"x")])

    def test_links_and_devices_are_refused(self):
        for kind in (tarfile.SYMTYPE, tarfile.LNKTYPE, tarfile.CHRTYPE,
                     tarfile.BLKTYPE, tarfile.FIFOTYPE):
            with self.assertRaises(site_tar.TarRefused, msg=kind):
                self.unpack([("x", special(kind, "/etc/passwd"))])

    def test_a_bomb_is_stopped(self):
        old = site_tar.MAX_UNPACKED
        site_tar.MAX_UNPACKED = 1000
        try:
            with self.assertRaises(site_tar.TarRefused):
                self.unpack([("big", b"0" * 5000)])
        finally:
            site_tar.MAX_UNPACKED = old

    def test_too_many_entries(self):
        old = site_tar.MAX_MEMBERS
        site_tar.MAX_MEMBERS = 2
        try:
            with self.assertRaises(site_tar.TarRefused):
                self.unpack([(f"f{i}", b"x") for i in range(3)])
        finally:
            site_tar.MAX_MEMBERS = old

    def test_not_a_tar(self):
        with tempfile.TemporaryDirectory() as d:
            with self.assertRaises(site_tar.TarRefused):
                site_tar.extract_site(b"plain text", d)

    def test_nothing_lands_outside(self):
        with tempfile.TemporaryDirectory() as d:
            inner = Path(d) / "in"
            inner.mkdir()
            with self.assertRaises(site_tar.TarRefused):
                site_tar.extract_site(make_tar([("../out.txt", b"x")]),
                                      inner)
            self.assertFalse((Path(d) / "out.txt").exists())


class Serve(unittest.TestCase):
    def test_serves_on_loopback_only(self):
        with tempfile.TemporaryDirectory() as d:
            (Path(d) / "index.html").write_text("hello")
            server, port = site_tar.serve(d)
            try:
                self.assertEqual(server.server_address[0], "127.0.0.1")
                with urllib.request.urlopen(
                        f"http://127.0.0.1:{port}/") as r:
                    self.assertEqual(r.read(), b"hello")
            finally:
                server.shutdown()
                server.server_close()


class Pure(unittest.TestCase):
    def test_gpu_flag(self):
        for r, want in (("ANGLE (NVIDIA, NVIDIA RTX 4090, Vulkan)", True),
                        ("Google SwiftShader", False),
                        ("llvmpipe (LLVM 15)", False),
                        ("ANGLE (Google, Vulkan, SwiftShader)", False),
                        ("", False), ("  ", False), (None, False)):
            self.assertIs(site_film.is_gpu(r), want, r)

    def test_still_times_are_even_and_span_the_scroll(self):
        t = site_film.still_times(10, 5)
        self.assertEqual(t, [0.0, 2.5, 5.0, 7.5, 10.0])
        self.assertEqual(len(site_film.still_times(4, 12)), 12)

    def test_request_guard(self):
        pub = lambda h, p: [(2, 1, 6, "", ("93.184.216.34", p))]
        priv = lambda h, p: [(2, 1, 6, "", ("169.254.169.254", p))]
        ok = site_film.request_ok
        self.assertTrue(ok("data:text/plain,x", 9, False, pub, {}))
        self.assertTrue(ok("http://127.0.0.1:9/a.js", 9, False, pub, {}))
        self.assertFalse(ok("http://127.0.0.1:10/", 9, False, pub, {}))
        self.assertFalse(ok("http://127.0.0.1:9/", 0, True, pub, {}))
        self.assertTrue(ok("https://fonts.example/f", 9, False, pub, {}))
        self.assertFalse(ok("https://meta.example/", 9, True, priv, {}))
        self.assertFalse(ok("http://example.com/", 9, False, pub, {}))
        self.assertFalse(ok("file:///etc/passwd", 9, False, pub, {}))


def job(**o):
    return {"kind": "site-film", "site": None, "url": "https://e.com/",
            "width": 1440, "height": 900, "seconds": 4, "frames": 4, **o}


class Answer(unittest.TestCase):
    def test_shape(self):
        a = site_film.answer(job(), b"webm", [b"j1", b"j2"],
                             "ANGLE (NVIDIA, RTX 4090, Vulkan)")
        self.assertEqual(sorted(a), sorted([
            "ok", "kind", "width", "height", "seconds", "video_b64",
            "frames_b64", "renderer", "gpu", "notes"]))
        self.assertEqual(base64.b64decode(a["video_b64"]), b"webm")
        self.assertEqual(len(a["frames_b64"]), 2)
        self.assertTrue(a["gpu"] and a["ok"])
        self.assertEqual(a["kind"], "site-film")

    def test_software_renderer_says_no_gpu(self):
        a = site_film.answer(job(), b"v", [b"j"], "SwiftShader")
        self.assertFalse(a["gpu"])

    def test_over_the_limit_is_refused_in_words(self):
        with self.assertRaises(site_film.FilmRefused) as c:
            site_film.answer(job(), b"v" * 7_000_000, [], "x")
        self.assertIn("put_urls", str(c.exception))


class Shrink(unittest.TestCase):
    def video(self, n):
        d = tempfile.mkdtemp()
        p = Path(d) / "v.webm"
        p.write_bytes(b"v" * n)
        return p

    def test_small_video_is_kept(self):
        p = self.video(100)
        self.assertEqual(len(site_film.shrink(p, 1000, ffmpeg=lambda: 1)),
                         100)

    def test_no_ffmpeg_refuses_in_words(self):
        with self.assertRaises(site_film.FilmRefused):
            site_film.shrink(self.video(9000), 1000, ffmpeg=lambda: None)

    def test_lower_bitrate_is_tried_until_it_fits(self):
        p = self.video(9000)
        rates = []

        def run(cmd, **k):
            rates.append(cmd[cmd.index("-b:v") + 1])
            Path(cmd[-1]).write_bytes(b"v" * (600 if len(rates) > 1
                                              else 9000))

            class R:
                returncode = 0
            return R()
        data = site_film.shrink(p, 1000, run=run, ffmpeg=lambda: "ff")
        self.assertEqual(rates, ["600k", "300k"])
        self.assertEqual(len(data), 600)


class RunFilm(unittest.TestCase):
    def rec(self, seen):
        def recorder(j, target, port, work, pw, resolve):
            seen.update(target=target, port=port)
            if j["site"] is not None:
                with urllib.request.urlopen(target) as r:
                    seen["body"] = r.read()
            p = Path(work) / "v.webm"
            p.write_bytes(b"webm")
            return (p, [b"a", b"b", b"c", b"d"], "NVIDIA RTX 4090",
                    ["blocked request: http://10.0.0.1/"])
        return recorder

    def test_url_job(self):
        seen = {}
        a = site_film.run_film(job(), recorder=self.rec(seen),
                               playwright=object())
        self.assertEqual(seen["target"], "https://e.com/")
        self.assertTrue(a["gpu"])
        self.assertEqual(len(a["frames_b64"]), 4)
        self.assertEqual(a["notes"], ["blocked request: http://10.0.0.1/"])

    def test_site_job_serves_the_unpacked_tar(self):
        seen = {}
        j = job(url=None, site=make_tar([("index.html", b"<b>hi")]))
        a = site_film.run_film(j, recorder=self.rec(seen),
                               playwright=object())
        self.assertTrue(seen["target"].startswith("http://127.0.0.1:"))
        self.assertEqual(seen["body"], b"<b>hi")
        self.assertTrue(a["ok"])

    def test_bad_tar_is_a_refusal(self):
        with self.assertRaises(site_film.FilmRefused):
            site_film.run_film(job(url=None, site=b"nope"),
                               recorder=self.rec({}), playwright=object())


class Handle(unittest.TestCase):
    def test_film_skips_the_volume_check(self):
        def no_volume():
            raise RuntimeError("volume missing")
        r = handler.handle(
            {"kind": "site-film", "url": "https://example.com/",
             "width": 800, "height": 600, "seconds": 4, "frames": 4},
            ready=no_volume, film=lambda j: {"ok": True, "got": j["url"]})
        self.assertEqual(r, {"ok": True, "got": "https://example.com/"})

    def test_refusals_come_back_as_error(self):
        r = handler.handle({"kind": "site-film", "width": 800},
                           film=lambda j: {})
        self.assertIn("refused", r["error"])

    def test_film_refusal_is_in_words(self):
        def big(j):
            raise site_film.FilmRefused("too big")
        r = handler.handle(
            {"kind": "site-film", "url": "https://example.com/",
             "width": 800, "height": 600, "seconds": 4, "frames": 4},
            film=big)
        self.assertEqual(r, {"error": "refused: too big"})


if __name__ == "__main__":
    unittest.main()
