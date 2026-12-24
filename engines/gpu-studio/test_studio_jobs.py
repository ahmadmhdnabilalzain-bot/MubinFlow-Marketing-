"""Job validation tests. No GPU, no network."""
import base64
import unittest
from pathlib import Path

from studio_jobs import JobError, validate


class NoPictureJob(unittest.TestCase):
    """LEDGER 4zm: the worker makes no pictures. They come only from
    the three picture models, never from a model on this volume."""

    def test_an_image_job_is_refused(self):
        with self.assertRaises(JobError):
            validate({"kind": "image", "prompt": "a loaf on oak"})

    def test_no_picture_model_is_installed(self):
        here = Path(__file__).resolve().parent
        for name in ("setup.sh", "Dockerfile", "handler.py",
                     "studio_jobs.py"):
            text = (here / name).read_text().lower()
            for word in ("z-image", "zimage", "diffusers"):
                self.assertNotIn(word, text, name)


def blend(**o):
    return {"kind": "blender", "script": "three-d/render_shot.py", **o}


class BlenderJobs(unittest.TestCase):
    def test_defaults(self):
        j = validate(blend())
        self.assertEqual((j["args"], j["files"], j["collect"]),
                         ([], {}, "out"))

    def test_script_must_stay_in_the_image(self):
        for bad in ("../x.py", "/etc/x.py", "a/../b.py", "x.sh",
                    "", None, "a b.py"):
            with self.assertRaises(JobError):
                validate(blend(script=bad))

    def test_args(self):
        validate(blend(args=["{work}/job.json", "{work}/out"]))
        for bad in ("x", [1], ["a\0b"], ["x" * 501], ["a"] * 65):
            with self.assertRaises(JobError):
                validate(blend(args=bad))

    def test_files_are_plain_names(self):
        validate(blend(files={"job.json": "{}"}))
        for bad in ({"../job.json": "{}"}, {"a/b.json": "{}"},
                    {"job.json": 5}, {"a": "x" * 2_000_001}):
            with self.assertRaises(JobError):
                validate(blend(files=bad))

    def test_files_total(self):
        f = {f"f{i}.json": "x" * 1_900_000 for i in range(4)}
        with self.assertRaises(JobError):
            validate(blend(files=f))

    def test_put_urls_are_https(self):
        validate(blend(put_urls={"frame_0001.png": "https://h/x?s=1"}))
        with self.assertRaises(JobError):
            validate(blend(put_urls={"a.png": "http://h/x"}))

    def test_collect(self):
        with self.assertRaises(JobError):
            validate(blend(collect="../out"))


class Kinds(unittest.TestCase):
    def test_setup_kind(self):
        self.assertEqual(validate({"kind": "setup"}), {"kind": "setup"})
        with self.assertRaises(JobError):
            validate({"kind": "setup", "x": 1})

    def test_kind(self):
        for bad in (None, [], {"kind": "video"}, {}):
            with self.assertRaises(JobError):
                validate(bad)


class FilmSizes(unittest.TestCase):
    """Rule 5ay: films are made in 1080p and 720p only."""

    def test_a_4k_film_is_refused_before_anything_runs(self):
        for w, h in ((2560, 1440), (1600, 1600), (2200, 900)):
            with self.assertRaisesRegex(JobError, "1080p or 720p"):
                validate({"kind": "site-film", "url": "https://x.example",
                          "width": w, "height": h, "seconds": 5,
                          "frames": 5})


if __name__ == "__main__":
    unittest.main()


class PathArgs(unittest.TestCase):
    def test_paths_stay_inside_work(self):
        validate(blend(args=["{work}/job.json", "--frames", "3:3"]))
        for bad in ("/etc/passwd", "../x", "{work}/../x", "a/{work}/b",
                    "{work}x/y", "{work}/a/../b", "--out=/etc/x",
                    "--out={work}/../x", "-a/../b=ok",
                    "--o{work}=1"):
            with self.assertRaises(JobError, msg=bad):
                validate(blend(args=[bad]))


def pub(host, port=443):
    return [(2, 1, 6, "", ("93.184.216.34", port))]


def priv(host, port=443):
    return [(2, 1, 6, "", ("10.0.0.5", port))]


def film(**o):
    return {"kind": "site-film", "width": 1440, "height": 900,
            "seconds": 10, "frames": 6, **o}


class SiteFilmJobs(unittest.TestCase):
    def good(self, **o):
        return validate(film(url="https://example.com/", **o), pub)

    def test_url_job(self):
        j = self.good()
        self.assertEqual((j["kind"], j["site"], j["url"]),
                         ("site-film", None, "https://example.com/"))
        self.assertEqual((j["width"], j["frames"]), (1440, 6))

    def test_site_job_decodes(self):
        b = base64.b64encode(b"tar bytes").decode()
        j = validate(film(site_b64=b), pub)
        self.assertEqual((j["site"], j["url"]), (b"tar bytes", None))

    def test_exactly_one_source(self):
        b = base64.b64encode(b"x").decode()
        for bad in (film(), film(site_b64=b, url="https://e.com/")):
            with self.assertRaises(JobError):
                validate(bad, pub)

    def test_url_rules(self):
        for bad in ("http://example.com/", "https://u:p@example.com/",
                    "https://example.com:8443/", "ftp://example.com/",
                    "https://", 7, "https://a b/"):
            with self.assertRaises(JobError, msg=str(bad)):
                validate(film(url=bad), pub)

    def test_url_must_resolve_public(self):
        with self.assertRaises(JobError):
            validate(film(url="https://intranet.example/"), priv)
        def boom(*a):
            raise OSError("no dns")
        with self.assertRaises(JobError):
            validate(film(url="https://nowhere.example/"), boom)

    def test_ranges(self):
        for k, bad in (("width", 319), ("width", 2561), ("height", 479),
                       ("height", 1601), ("seconds", 3),
                       ("seconds", 21), ("frames", 3), ("frames", 13),
                       ("frames", "6"), ("seconds", True)):
            with self.assertRaises(JobError, msg=f"{k}={bad}"):
                self.good(**{k: bad})
        self.good(width=320, height=480, seconds=4, frames=4)
        self.good(width=1920, height=1080, seconds=20, frames=12)

    def test_missing_size_is_refused(self):
        with self.assertRaises(JobError):
            validate({"kind": "site-film", "url": "https://e.com/"}, pub)

    def test_site_size_and_base64(self):
        big = base64.b64encode(b"x" * 8_000_001).decode()
        for bad in (big, "!!!not base64", "", 5):
            with self.assertRaises(JobError):
                validate(film(site_b64=bad), pub)
        ok = base64.b64encode(b"x" * 8_000_000).decode()
        self.assertEqual(len(validate(film(site_b64=ok), pub)["site"]),
                         8_000_000)

    def test_unknown_field(self):
        with self.assertRaises(JobError):
            self.good(put_urls={})


class TheKitServesEveryKind(unittest.TestCase):
    """LEDGER 4jd: the committed job client takes each kind of job the
    agent's recipes use (Blender, site film)."""

    def test_each_kind_the_kit_names_is_accepted(self):
        blender = validate({"kind": "blender", "script": "scene.py"})
        self.assertEqual(blender["kind"], "blender")
        with self.assertRaises(JobError):
            validate({"kind": "lead-made-render"})
