"""RunPod serverless worker for a film cut-out.

Job input: {"video_url", "result_put_url", "fps"?, "long_side"?}.
It reads the film, cuts every frame (GPU when onnxruntime has one),
encodes ProRes 4444 with alpha, PUTs it to result_put_url and returns
{"ok", "frames", "model_sha256"}. The model path is MATTE_MODEL.
Docs read 2026-12-10: https://docs.runpod.io/serverless/workers/
handler-functions (runpod.serverless.start({"handler": fn})).
"""
import os
import sys
import tempfile
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import matte_core as core  # noqa: E402
import matte_film as film  # noqa: E402

_SESS = None


def session():
    global _SESS
    if _SESS is None:
        path = os.environ.get("MATTE_MODEL", "/models/birefnet.onnx")
        core.check_model(path)
        _SESS = core.load_session(path, gpu=True)
    return _SESS


def fetch(url, dest):
    with urllib.request.urlopen(url, timeout=300) as r, \
            open(dest, "wb") as f:
        while True:
            b = r.read(1 << 20)
            if not b:
                break
            f.write(b)


def put(path, url):
    with open(path, "rb") as f:
        req = urllib.request.Request(url, f.read(), method="PUT")
    urllib.request.urlopen(req, timeout=600).close()


def handle(job, sess=None):
    i = job["input"]
    with tempfile.TemporaryDirectory() as w:
        src = os.path.join(w, "in.mp4")
        fetch(i["video_url"], src)
        r = film.run(sess or session(), src, w, i.get("fps", 0),
                     i.get("long_side", 0))
        fps = i.get("fps") or film.probe_fps(src)
        mov = film.encode(w, fps, os.path.join(w, "cut.mov"))
        put(mov, i["result_put_url"])
    return {"ok": True, "frames": r["frames"],
            "model_sha256": core.MODEL_SHA256}


if __name__ == "__main__":
    import runpod
    runpod.serverless.start({"handler": handle})
