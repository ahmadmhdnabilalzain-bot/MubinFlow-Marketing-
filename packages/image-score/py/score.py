"""Score pictures: python3 score.py --scorer NAME [--prompt T] FILE..
Prints one JSON object with a list of results. Scores order candidates
and drop clear failures; they never pass work."""
import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scorers import SCORERS


def run(files, scorer, prompt):
    fn = SCORERS[scorer]
    out = []
    for f in files:
        try:
            out.append({"file": f, "scorer": scorer, **fn(f, prompt)})
        except Exception as e:  # one bad file must not stop the batch
            out.append({"file": f, "scorer": scorer, "aesthetic": None,
                        "fit": None, "error": type(e).__name__})
    return {"results": out}


def main(argv=None):
    p = argparse.ArgumentParser()
    p.add_argument("--scorer", default="heuristic", choices=SCORERS)
    p.add_argument("--prompt")
    p.add_argument("--download", action="store_true",
                   help="fetch the aesthetic head into the cache")
    p.add_argument("files", nargs="*")
    a = p.parse_args(argv)
    if a.download:
        import aesthetic
        print(aesthetic.download_head())
        return
    json.dump(run(a.files, a.scorer, a.prompt), sys.stdout)
    print()


if __name__ == "__main__":
    main()
