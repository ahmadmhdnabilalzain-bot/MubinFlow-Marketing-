"""Command line: python3 matte.py still|film IN OUT --model PATH.
Prints one JSON line last: {"ok": true, ...} or {"ok": false, ...}."""
import argparse
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402
import matte_core as core  # noqa: E402
import matte_film as film  # noqa: E402


def still(sess, src, out):
    t0 = time.time()
    rgb = np.asarray(Image.open(src).convert("RGB"))
    a = core.refine(rgb, core.raw_alpha(sess, rgb))
    os.makedirs(out, exist_ok=True)
    Image.fromarray(core.cut(rgb, a)).save(os.path.join(out, "cut.png"))
    Image.fromarray((a * 255 + 0.5).astype(np.uint8)).save(
        os.path.join(out, "alpha.png"))
    return {"width": rgb.shape[1], "height": rgb.shape[0],
            "seconds": round(time.time() - t0, 2)}


def main(argv):
    p = argparse.ArgumentParser()
    p.add_argument("mode", choices=["still", "film"])
    p.add_argument("src")
    p.add_argument("out")
    p.add_argument("--model", required=True)
    p.add_argument("--threads", type=int, default=0)
    p.add_argument("--fps", type=float, default=0)
    p.add_argument("--long-side", type=int, default=0)
    p.add_argument("--encode", action="store_true")
    p.add_argument("--skip-hash", action="store_true")
    a = p.parse_args(argv)
    try:
        core.check_model(a.model, not a.skip_hash)
        sess = core.load_session(a.model, a.threads)
        if a.mode == "still":
            r = still(sess, a.src, a.out)
        else:
            r = film.run(sess, a.src, a.out, a.fps, a.long_side)
            if a.encode:
                f = a.fps or film.probe_fps(a.src)
                r["video"] = film.encode(
                    a.out, f, os.path.join(a.out, "cut.mov"))
        print(json.dumps({"ok": True, "model_sha256": core.MODEL_SHA256,
                          **r}))
        return 0
    except Exception as e:  # reported as data, never a trace with paths
        print(json.dumps({"ok": False, "error": str(e)[:300]}))
        return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
