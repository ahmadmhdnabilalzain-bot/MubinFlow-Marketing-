"""Job validation tests. No GPU, no network."""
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
