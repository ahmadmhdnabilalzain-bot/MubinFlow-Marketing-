"""Runpod Serverless handler for the GPU studio.

Job input: see studio_jobs.py. Results travel as JSON, so a picture
comes back as base64. Limits (Runpod docs, serverless/workers/
handler-functions, "Payload limits"): 10 MB for /run, 20 MB for
/runsync, results kept 30 minutes for /run. The handler keeps its
answer under RESULT_LIMIT and otherwise uploads to a caller's
`put_urls` or refuses in words.

A `site-film` job (site_film.py) needs no weights: it runs Chromium
from the image.

Weights and Blender are read from the network volume at STUDIO_ROOT
(/runpod-volume). READY names the model revision; setup.sh installs what a
volume without it lacks.
"""
import base64
import concurrent.futures
import fcntl
import ipaddress
import os
import shutil
import socket
import subprocess
import urllib.parse
import urllib.request
from pathlib import Path

import blender_job
import site_film
from studio_jobs import (JobError, LICENCE, MODEL, REVISION,
                         validate)

ROOT = Path(os.environ.get("STUDIO_ROOT", "/runpod-volume"))
HERE = Path(__file__).resolve().parent
SCRIPTS = Path(os.environ.get("STUDIO_SCRIPTS", "/app/scripts"))
RESULT_LIMIT = 9_000_000
UA = "mf-gpu-studio/1"
# setup.sh links $ROOT/blender to the Blender directory; the
# executable is the file of the same name inside it.
BLENDER_BIN = ROOT / "blender" / "blender"


# a READY that names no revision was written for this one
FIRST_REVISION = "f332072aa78be7aecdf3ee76d5c247082da564a6"


def is_ready(root):
    """The volume holds the revision this image asks for."""
    mark = root / "READY"
    if not mark.exists():
        return False
    words = mark.read_text().split()
    named = words[0] if words and len(words[0]) == 40 else FIRST_REVISION
    return named == REVISION


def check_ready(root=None):
    """A user job runs only on a volume that is already set up: it
    never installs, so it never bills for an install."""
    root = Path(root or ROOT)
    if not root.is_dir():
        raise RuntimeError(f"the network volume is not mounted at {root}")
    if not is_ready(root):
        raise RuntimeError("the studio volume is not set up (Blender and "
                           "the model are missing): the operator runs a "
                           'job {"kind": "setup"} once')


def run_setup(root=None, run=subprocess.run, allowed=None):
    """Install Blender and the weights on the volume, once. Only when
    the endpoint's STUDIO_ALLOW_SETUP is 1: the operator's step."""
    allowed = os.environ.get("STUDIO_ALLOW_SETUP") == "1" \
        if allowed is None else allowed
    if not allowed:
        raise RuntimeError("setup is off: set STUDIO_ALLOW_SETUP=1 on "
                           "the endpoint for the setup job")
    root = Path(root or ROOT)
    if not root.is_dir():
        raise RuntimeError(f"the network volume is not mounted at {root}")
    if is_ready(root):
        return {"ok": True, "kind": "setup", "already": True}
    with open(root / ".setup.lock", "w") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        if is_ready(root):
            return {"ok": True, "kind": "setup", "already": True}
        r = run(["bash", str(HERE / "setup.sh")],
                env={**os.environ, "STUDIO_ROOT": str(root)})
        if r.returncode != 0:
            raise RuntimeError("setup.sh failed; see the worker log")
    return {"ok": True, "kind": "setup", "already": False}


def _b64(b):
    return base64.b64encode(b).decode("ascii")


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


def put_allowed(url, hosts=None, resolve=socket.getaddrinfo):
    """True only for https on an allowlisted host that resolves to
    public addresses. STUDIO_PUT_HOSTS lists the hosts; none means no
    upload is allowed at all."""
    hosts = hosts if hosts is not None else [
        h.strip().lower() for h in
        os.environ.get("STUDIO_PUT_HOSTS", "").split(",") if h.strip()]
    u = urllib.parse.urlsplit(url)
    if u.scheme != "https" or not u.hostname or u.hostname not in hosts:
        return False
    try:
        found = resolve(u.hostname, u.port or 443)
    except OSError:
        return False
    return all(ipaddress.ip_address(f[4][0]).is_global for f in found)


def _put(url, data):
    if not put_allowed(url):
        raise RuntimeError("put_urls host is not allowed for upload")
    req = urllib.request.Request(url, data=data, method="PUT",
                                 headers={"User-Agent": UA})
    opener = urllib.request.build_opener(_NoRedirect)
    with opener.open(req, timeout=600) as r:
        return r.status


def run_image(job, gen=None, put=None):
    import zimage
    gen = gen or (lambda j: zimage.generate(j, str(ROOT / "hf")))
    image, seconds = gen(job)
    fmt, data = zimage.encode(image, RESULT_LIMIT * 3 // 4)
    return {"ok": True, "kind": "image", "format": fmt,
            "data_b64": _b64(data), "model": MODEL, "licence": LICENCE,
            "seed": job["seed"], "width": job["width"],
            "height": job["height"], "steps": job["steps"],
            "seconds": round(seconds, 2)}


def _entry(name, kind, data, puts, put):
    if name in puts:
        put(puts[name], data)
        return {"name": name, "kind": kind, "bytes": len(data),
                "uploaded": True}
    if kind == "text":
        return {"name": name, "kind": kind, "bytes": len(data),
                "text": data.decode("utf-8", "replace")}
    return {"name": name, "kind": kind, "bytes": len(data),
            "data_b64": _b64(data)}


def run_blender(job, run=None, put=None):
    put = put or _put
    run = run or (lambda j: blender_job.run(
        BLENDER_BIN, SCRIPTS, j))
    work, seconds, tail = run(job)
    try:
        got = blender_job.collect(work, job["collect"])
        files = [_entry(n, k, d, job["put_urls"], put)
                 for n, k, d in got]
        size = sum(len(f.get("data_b64", "")) + len(f.get("text", ""))
                   for f in files)
        if size > RESULT_LIMIT:
            raise RuntimeError("the result is over the 10 MB /run "
                               "limit: render fewer frames or pass "
                               "put_urls")
        return {"ok": True, "kind": "blender",
                "seconds": round(seconds, 2), "files": files,
                "log": tail}
    finally:  # a warm worker must not fill up, or keep a caller's files
        shutil.rmtree(work, ignore_errors=True)


def _off_loop(fn, *args):
    """Run fn on a fresh thread that has no asyncio loop. The runpod
    SDK calls the handler inside its loop, and Playwright's sync API
    refuses to start there. Exceptions propagate through result()."""
    with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
        return pool.submit(fn, *args).result()


def handle(raw, image=run_image, blender=run_blender, ready=check_ready,
           setup=run_setup, film=site_film.run_film):
    """Validate, check ready, run. Errors come back as {"error": ...}.
    A film needs Chromium only, so it skips the volume check."""
    try:
        job = validate(raw)
        if job["kind"] == "setup":
            return setup()
        if job["kind"] == "site-film":
            return _off_loop(film, job)
        ready()
        return image(job) if job["kind"] == "image" else blender(job)
    except (JobError, site_film.FilmRefused) as e:
        return {"error": f"refused: {e}"}
    except Exception as e:  # the worker must answer, never crash
        return {"error": f"{type(e).__name__}: {str(e)[:600]}"}


def handler(job):
    return handle((job or {}).get("input"))


if __name__ == "__main__":
    import runpod
    runpod.serverless.start({"handler": handler})
