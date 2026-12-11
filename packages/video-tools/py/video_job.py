"""Video tools job: JSON out on stdout.

Usage:
  python video_job.py shots <video> [--threshold N] [--min-len S] [--out D]
  python video_job.py beats <audio>
  python video_job.py loudness <media> [--platform NAME ...]
Exit 0 on success (last stdout line is JSON), 2 on a refusal with
{"error": "..."}.
"""
import argparse
import json
import os
import sys

import beats
import loudness
import shots

VERSION = 1


def parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser()
    sub = p.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("shots")
    s.add_argument("video")
    s.add_argument("--threshold", type=float, default=27.0)
    s.add_argument("--min-len", type=float, default=0.5)
    s.add_argument("--out")
    b = sub.add_parser("beats")
    b.add_argument("audio")
    n = sub.add_parser("loudness")
    n.add_argument("media")
    n.add_argument("--platform", action="append", default=[])
    return p


def run(a) -> dict:
    path = getattr(a, "video", None) or getattr(a, "audio", None) \
        or a.media
    if not os.path.exists(path):
        raise ValueError(f"no such file: {path}")
    if a.cmd == "shots":
        return shots.detect_shots(path, a.threshold, a.min_len, a.out)
    if a.cmd == "beats":
        return beats.beat_grid(path)
    names = a.platform or ["youtube"]
    return loudness.report(path, names)


def main() -> int:
    a = parser().parse_args()
    try:
        out = run(a)
    except (ValueError, RuntimeError) as e:
        print(json.dumps({"error": str(e)}))
        return 2
    out["version"] = VERSION
    print(json.dumps(out))
    return 0


if __name__ == "__main__":
    sys.exit(main())
