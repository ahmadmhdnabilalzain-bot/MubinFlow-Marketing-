"""Audit tests: job folders, texture files and script options."""
import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import blender_job
import handler
from studio_jobs import JobError, validate


def job(**kw):
    return {"kind": "blender", "script": "a.py", **kw}


class AuditStudio(unittest.TestCase):
    def test_work_folder_is_removed_after_the_answer(self):
        work = Path(tempfile.mkdtemp(prefix="job-"))
        (work / "out").mkdir()
        (work / "out" / "a.txt").write_text("x")
        got = handler.run_blender(
            validate(job()), run=lambda j: (work, 1.0, ""))
        self.assertEqual(got["files"][0]["text"], "x")
        self.assertFalse(work.exists())

    def test_work_folder_is_removed_when_the_answer_is_refused(self):
        work = Path(tempfile.mkdtemp(prefix="job-"))
        (work / "out").mkdir()
        (work / "out" / "a.txt").write_text("x" * 20)
        with mock.patch.object(handler, "RESULT_LIMIT", 5):
            with self.assertRaises(RuntimeError):
                handler.run_blender(
                    validate(job()), run=lambda j: (work, 1.0, ""))
        self.assertFalse(work.exists())

    def test_a_json_list_file_is_left_as_it_is(self):
        work = Path(tempfile.mkdtemp())
        (work / "a.json").write_text(json.dumps([1, 2]))
        with mock.patch.dict(os.environ,
                             {"STUDIO_TEXTURE_DIR": "/app/assets"}):
            blender_job._texture_fix(work, {"a.json": "[1, 2]"})
        self.assertEqual(json.loads((work / "a.json").read_text()), [1, 2])

    def test_review_studio_a_list_file_cannot_climb_out(self):
        work = Path(tempfile.mkdtemp())
        (work / "a.json").write_text(json.dumps(["../up"]))
        with mock.patch.dict(os.environ,
                             {"STUDIO_TEXTURE_DIR": "/app/assets"}):
            with self.assertRaises(ValueError):
                blender_job._texture_fix(work, {"a.json": ""})

    def test_a_short_option_cannot_carry_a_path(self):
        for arg in ("-o/etc/x", "-o{work}/x"):
            with self.assertRaises(JobError):
                validate(job(args=[arg]))
        validate(job(args=["-1.5", "-o", "{work}/out", "--n=2"]))


if __name__ == "__main__":
    unittest.main()
