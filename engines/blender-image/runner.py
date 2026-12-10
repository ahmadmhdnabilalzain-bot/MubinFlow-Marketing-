"""Job runner for the Blender image: one edit, then the pod stops.

Reads JOB_URL (a signed address) for the manifest, downloads the
inputs, runs finish.py, stamps the film with FFmpeg, uploads the
results and a status object, and stops the pod. A watchdog stops it
after LIMIT seconds whatever happens.
"""
import json
import os
import re
import subprocess
import sys
import threading
import urllib.request

LIMIT = 3300
FINISH = "/app/blender/finish.py"
GPU_FAIL = re.compile(r"Unable to initialize|libEGL|No GPU|GPU context", re.I)


UA = "mf-runner/1"


def get(url):
    # Cloudflare refuses Python's default agent name (error 1010).
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=600) as r:
        return r.read()


def put(url, data):
    req = urllib.request.Request(url, data=data, method="PUT")
    req.add_header("content-length", str(len(data)))
    req.add_header("User-Agent", UA)
    urllib.request.urlopen(req, timeout=900).read()


def put_file(url, path):
    put(url, open(path, "rb").read())


def fetch_inputs(manifest, io=get):
    """Downloads every input to its path; returns the paths."""
    out = []
    for item in manifest["inputs"]:
        os.makedirs(os.path.dirname(item["path"]), exist_ok=True)
        with open(item["path"], "wb") as f:
            f.write(io(item["url"]))
        out.append(item["path"])
    return out


def blender(job_path, execute=subprocess.run):
    """Runs finish.py; the GPU compositor falls back to the CPU."""
    for compositor in ("GPU", "CPU"):
        job = json.load(open(job_path))
        if job["device"]["compositor"] != compositor:
            if compositor == "GPU":
                continue
            job["device"]["compositor"] = "CPU"
            json.dump(job, open(job_path, "w"))
        p = execute([sys.executable, "-I", FINISH, "--", job_path],
                    capture_output=True, text=True)
        tail = ((p.stdout or "") + (p.stderr or ""))[-1500:]
        if p.returncode == 0:
            return {"ok": True, "deviceUsed": compositor}
        if compositor == "CPU" or not GPU_FAIL.search(tail):
            return {"ok": False, "error": tail}
    return {"ok": False, "error": "no run"}


def stamp(raw, out, execute=subprocess.run):
    """A stream copy without Blender's time tag: the same bytes."""
    cmd = ["ffmpeg", "-y", "-i", raw, "-map", "0", "-c", "copy",
           "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:v",
           "+bitexact", "-flags:a", "+bitexact", "-use_editlist", "0",
           "-movflags", "+faststart+negative_cts_offsets", out]
    return execute(cmd, capture_output=True).returncode == 0


def upload_results(manifest, report, up=put_file):
    o = manifest["outputs"]
    if manifest.get("stills"):
        for name, url in o["stills"].items():
            up(url, os.path.join(manifest["outDir"], name))
    else:
        up(o["film"], manifest["film"])
    up(o["report"], report)


def self_stop(env=os.environ, delete=None):
    """Removes the pod through the pod's own key."""
    pod, key = env.get("RUNPOD_POD_ID"), env.get("RUNPOD_API_KEY")
    if not (pod and key):
        return False
    base = env.get("RUNPOD_API_BASE", "https://api.runpod.io/v2")
    req = urllib.request.Request(f"{base}/pods/{pod}", method="DELETE")
    req.add_header("Authorization", f"Bearer {key}")
    req.add_header("User-Agent", UA)
    try:
        (delete or urllib.request.urlopen)(req, timeout=60)
        return True
    except Exception:
        return False


def work(manifest, io=None):
    """The steps in order; returns the status object."""
    io = io or {}
    fetch_inputs(manifest, io.get("get", get))
    ran = blender(manifest["jobPath"], io.get("run", subprocess.run))
    if not ran["ok"]:
        return ran
    if not manifest.get("stills") and not stamp(
            manifest["raw"], manifest["film"], io.get("run",
                                                      subprocess.run)):
        return {"ok": False, "error": "stamp failed"}
    upload_results(manifest, os.path.join(manifest["outDir"],
                                          "report.json"),
                   io.get("up", put_file))
    return {"ok": True, "deviceUsed": ran["deviceUsed"]}


def main(env=os.environ):
    timer = threading.Timer(LIMIT, lambda: (self_stop(env), os._exit(2)))
    timer.daemon = True
    timer.start()
    manifest, status = None, {"ok": False, "error": "no manifest"}
    try:
        manifest = json.loads(get(env["JOB_URL"]))
        status = work(manifest)
    except Exception as e:  # reported, then the pod stops
        status = {"ok": False, "error": str(e)[-1500:]}
    try:
        if manifest:
            put(manifest["outputs"]["status"],
                json.dumps(status).encode())
    finally:
        self_stop(env)


if __name__ == "__main__":
    main()
