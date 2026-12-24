"""The volume's setup marker: written once Blender is installed."""
import os
import subprocess
import tempfile
import unittest
from pathlib import Path

import handler

SETUP = Path(__file__).parent / "setup.sh"


def install(root):
    """Run setup.sh with Blender already on the volume."""
    blender = root / "blender-5.3.1-linux-x64"
    blender.mkdir(exist_ok=True)
    (blender / "blender").write_text("#!/bin/sh\n")
    (blender / "blender").chmod(0o755)
    subprocess.run(["bash", str(SETUP)], check=True, capture_output=True,
                   env={**os.environ, "STUDIO_ROOT": str(root)})


class Marker(unittest.TestCase):
    def setUp(self):
        self.root = Path(tempfile.mkdtemp(prefix="vol-"))

    def test_setup_marks_the_volume_ready(self):
        with self.assertRaises(RuntimeError):
            handler.check_ready(self.root)
        install(self.root)
        handler.check_ready(self.root)
        self.assertTrue((self.root / "blender" / "blender").exists())

    def test_a_volume_set_up_earlier_stays_ready(self):
        (self.root / "READY").write_text("2026-10-01T00:00:00Z\n")
        handler.check_ready(self.root)


if __name__ == "__main__":
    unittest.main()
