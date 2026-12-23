"""The volume's setup markers belong to one model revision."""
import os
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import handler
from studio_jobs import REVISION

SETUP = (Path(__file__).parent / "setup.sh").read_text()
OTHER = "b" * 40


def install(root, revision=REVISION):
    """Run setup.sh with stand-ins; returns how often it downloaded."""
    blender = root / "blender-5.3.1-linux-x64"
    blender.mkdir(exist_ok=True)
    (blender / "blender").write_text("#!/bin/sh\n")
    (blender / "blender").chmod(0o755)
    stubs = root / "stubs"
    stubs.mkdir(exist_ok=True)
    (stubs / "python3").write_text(
        f'#!/bin/sh\ncat >/dev/null\necho x >> "{root}/fetched"\n')
    (stubs / "python3").chmod(0o755)
    script = root / "setup.sh"
    script.write_text(SETUP.replace(REVISION, revision, 1))
    log = root / "fetched"
    log.write_text("")
    subprocess.run(["bash", str(script)], check=True, capture_output=True,
                   env={**os.environ, "STUDIO_ROOT": str(root),
                        "PATH": f"{stubs}:{os.environ['PATH']}"})
    return len(log.read_text().split())


class Marker(unittest.TestCase):
    def setUp(self):
        self.root = Path(tempfile.mkdtemp(prefix="vol-"))

    def test_a_new_revision_is_downloaded_and_marked(self):
        self.assertEqual(install(self.root), 1)
        self.assertEqual(install(self.root), 0)
        self.assertEqual(install(self.root, OTHER), 1)
        self.assertTrue((self.root / "READY").read_text()
                        .startswith(OTHER))

    def test_an_old_volume_keeps_the_first_revision(self):
        (self.root / "hf").mkdir()
        (self.root / "hf" / ".zimage-ok").write_text("")
        (self.root / "READY").write_text("2026-10-01T00:00:00Z\n")
        handler.check_ready(self.root)
        self.assertEqual(install(self.root), 0)
        self.assertEqual(install(self.root, OTHER), 1)

    def test_a_volume_of_another_revision_is_not_ready(self):
        install(self.root)
        handler.check_ready(self.root)
        with mock.patch.object(handler, "REVISION", OTHER):
            with self.assertRaises(RuntimeError):
                handler.check_ready(self.root)
            ran = []

            class Done:
                returncode = 0

            got = handler.run_setup(
                self.root, allowed=True,
                run=lambda *a, **k: ran.append(1) or Done())
            self.assertEqual((got["already"], ran), (False, [1]))


if __name__ == "__main__":
    unittest.main()
