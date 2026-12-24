"""Job validation tests. No GPU, no network."""
import base64
import unittest

from studio_jobs import JobError, round16, validate


def img(**o):
    return {"kind": "image", "prompt": "a loaf on oak", **o}


class ImageJobs(unittest.TestCase):
    def test_defaults(self):
        j = validate(img())
        self.assertEqual((j["width"], j["height"]), (1024, 1024))
        self.assertEqual((j["steps"], j["seed"]), (9, 0))

    def test_sizes_round_to_sixteen(self):
        j = validate(img(width=1000, height=1081))
        self.assertEqual((j["width"], j["height"]), (1008, 1088))
        self.assertEqual(round16(256), 256)

    def test_size_range(self):
        for bad in (100, 4096, "1024", True, 1024.5):
            with self.assertRaises(JobError):
                validate(img(width=bad))

    def test_prompt(self):
        for bad in ("", "   ", None, 7, "x" * 4001):
            with self.assertRaises(JobError):
                validate(img(prompt=bad))

    def test_seed_and_steps(self):
        with self.assertRaises(JobError):
            validate(img(seed=-1))
        with self.assertRaises(JobError):
            validate(img(seed=2**32))
        with self.assertRaises(JobError):
            validate(img(steps=0))
        self.assertEqual(validate(img(seed=2**32 - 1))["seed"], 2**32 - 1)

    def test_unknown_field(self):
        with self.assertRaises(JobError):
            validate(img(guidance=5))


def blend(**o):
    return {"kind": "blender", "script": "three-d/render_shot.py", **o}


class SceneKitJob(unittest.TestCase):
    """The job packages/scene-kit sends, and the image that serves it."""

    def test_scene_job_validates(self):
        job = {"kind": "blender", "script": "scene-kit/render_scene.py",
               "args": ["render", "{work}/job.json", "{work}/out"],
               "files": {"job.json": "{}"}, "collect": "out"}
        self.assertEqual(validate(job)["script"], job["script"])

    def test_image_carries_the_scripts(self):
        from pathlib import Path
        root = Path(__file__).resolve().parents[2]
        docker = (root / "engines/gpu-studio/Dockerfile").read_text()
        src = "packages/scene-kit/src/render/blender/"
        self.assertIn(f"COPY {src} /app/scripts/scene-kit/", docker)
        self.assertTrue((root / src / "render_scene.py").is_file())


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
    agent's recipes use (picture, Blender, site film)."""

    def test_each_kind_the_kit_names_is_accepted(self):
        self.assertEqual(validate(img())["kind"], "image")
        blender = validate({"kind": "blender", "script": "scene.py"})
        self.assertEqual(blender["kind"], "blender")
        with self.assertRaises(JobError):
            validate({"kind": "lead-made-render"})
