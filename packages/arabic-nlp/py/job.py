"""Route Arabic comments by dialect and score sentiment.

JSON in on stdin: {"comments": [{"id": "...", "text": "..."}]}
JSON out on stdout. Usage:
  python job.py --recorded answers.json < in.json   (offline)
  python job.py --live < in.json     (real models, needs downloads)
"""
import argparse
import json
import sys

import analyse
import backends


def main(argv=None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--recorded")
    ap.add_argument("--live", action="store_true")
    args = ap.parse_args(argv)
    payload = json.load(sys.stdin)
    rows = payload.get("comments") or []
    if not rows or args.live == bool(args.recorded):
        msg = "give comments and exactly one of --live, --recorded"
        print(json.dumps({"error": msg}))
        return 2
    try:
        be = (backends.CamelBackend() if args.live
              else backends.RecordedBackend(args.recorded))
        out = analyse.run(rows, be)
    except (KeyError, ImportError) as e:
        print(json.dumps({"error": f"the models are not ready: {e}"}))
        return 2
    print(json.dumps(out, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
