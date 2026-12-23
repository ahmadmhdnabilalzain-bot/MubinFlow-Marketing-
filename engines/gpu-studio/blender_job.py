"""Headless Blender runner: `blender -b -P script -- args`.

The script is read from the image's script folder only. `{work}` in an
arg becomes the job's work folder. Files the job carries are written
there first. Everything the script leaves in <work>/<collect> comes
back.
"""
import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

KEEP = {".png": "image", ".jpg": "image", ".exr": "image",
        ".json": "text", ".txt": "text", ".glb": "binary"}
MAX_GLB = 20_000_000
TIMEOUT = int(os.environ.get("STUDIO_BLENDER_TIMEOUT", "1500"))


def script_path(root, rel):
    """The script inside `root`, or ValueError."""
    base = Path(root).resolve()
    p = (base / rel).resolve()
    if base not in p.parents or not p.is_file():
        raise ValueError(f"script {rel} is not in the image")
    return p


def _unsafe(v):
    """Any string in the job that climbs out of its folder."""
    if isinstance(v, str):
        return v.startswith("/") or ".." in v.replace("\\", "/").split("/")
    if isinstance(v, dict):
        return any(_unsafe(x) for x in v.values())
    if isinstance(v, list):
        return any(_unsafe(x) for x in v)
    return False


def _texture_fix(work, files):
    """Point a shot's textureDir at the image's own textures."""
    tex = os.environ.get("STUDIO_TEXTURE_DIR", "")
    for name in files:
        p = work / name
        if not tex or p.suffix != ".json":
            continue
        try:
            data = json.loads(p.read_text())
        except ValueError:
            continue
        named = data
        if isinstance(data, dict):
            named = {k: v for k, v in data.items() if k != "textureDir"}
        if _unsafe(named):
            raise ValueError("a name in the job climbs out of its folder")
        if isinstance(data, dict) and "textureDir" in data:
            data["textureDir"] = tex
            p.write_text(json.dumps(data))


def run(blender, scripts, job):
    """Run one Blender job; returns (work Path, seconds, log tail)."""
    script = script_path(scripts, job["script"])
    work = Path(tempfile.mkdtemp(prefix="job-", dir=os.environ.get(
        "STUDIO_TMP", None)))
    try:
        return (work, *_run_in(work, blender, script, job))
    except Exception:
        shutil.rmtree(work, ignore_errors=True)
        raise


def _run_in(work, blender, script, job):
    """Write the job's files and run; returns (seconds, log tail)."""
    import time
    (work / job["collect"]).mkdir()
    for name, text in job["files"].items():
        (work / name).write_text(text)
    _texture_fix(work, job["files"])
    args = [a.replace("{work}", str(work)) for a in job["args"]]
    cmd = [str(blender), "-b", "-noaudio", "-P", str(script), "--"] + args
    t0 = time.time()
    p = subprocess.run(cmd, capture_output=True, text=True,
                       timeout=TIMEOUT, cwd=str(work))
    tail = (p.stdout + p.stderr)[-800:]
    if p.returncode != 0:
        raise RuntimeError(f"blender exited {p.returncode}: {tail}")
    return time.time() - t0, tail


def collect(work, folder):
    """Files the script left, as [(name, kind, bytes)] by name."""
    out = []
    for p in sorted((Path(work) / folder).iterdir()):
        kind = KEEP.get(p.suffix.lower())
        if kind and p.is_file():
            if kind == "binary" and p.stat().st_size > MAX_GLB:
                raise RuntimeError(f"{p.name} is over 20 MB: a model "
                                   "file must stay under 20 MB")
            out.append((p.name, kind, p.read_bytes()))
    return out
