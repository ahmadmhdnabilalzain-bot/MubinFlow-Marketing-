"""Job entry: one JSON request on stdin, one JSON answer on stdout.

Exit 0 with the answer, 2 with {"error": ...} for a refusal.
Tasks: cluster (keywords or comments), comments (monthly), dupes.
"""
import argparse
import json
import sys

import numpy as np

from cluster import Refused, fit, topic_rows, topical_map, trust
from comments import by_month
from dupes import cannibalised, near_duplicate_pages
from embed import embed


def public(rows: list[dict]) -> list[dict]:
    return [{k: v for k, v in r.items() if k != "centre"} for r in rows]


def run_cluster(req: dict, kind: str) -> dict:
    items = req["items"]
    texts = [i["text"] for i in items]
    vol = [float(i.get("volume", 1)) for i in items]
    emb = embed(texts, kind)
    model, labels = fit(texts, emb, req.get("topics"))
    rows = topic_rows(model, labels, texts, emb, vol)
    out = int(np.sum(labels < 0))
    return {"task": "cluster", "embedder": kind, "items": len(texts),
            "trust": trust(len(texts), out), "topics": public(rows),
            "outliers": [i for i, t in enumerate(labels) if t < 0],
            "map": topical_map(rows)}


def run_comments(req: dict, kind: str) -> dict:
    items = req["items"]
    texts = [i["text"] for i in items]
    emb = embed(texts, kind)
    model, labels = fit(texts, emb, req.get("topics"))
    rows = topic_rows(model, labels, texts, emb, [1.0] * len(texts))
    ids = [r["id"] for r in rows]
    out = int(np.sum(labels < 0))
    return {"task": "comments", "embedder": kind, "items": len(texts),
            "trust": trust(len(texts), out), "topics": public(rows),
            "months": by_month([i["date"] for i in items], labels, ids)}


def run_dupes(req: dict) -> dict:
    pages = req.get("pages", [])
    if len(pages) < 2:
        raise Refused("at least two pages are needed")
    th = float(req.get("threshold", 0.8))
    return {"task": "dupes", "pages": len(pages), "threshold": th,
            "near_duplicates": near_duplicate_pages(pages, th),
            "cannibalised": cannibalised(req.get("rankings", []),
                                         float(req.get("keyword_overlap",
                                                       0.6)))}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--embedder", default="e5", choices=["e5", "hash"])
    args = ap.parse_args()
    req = json.load(sys.stdin)
    try:
        task = req["task"]
        if task == "dupes":
            res = run_dupes(req)
        elif task == "comments":
            res = run_comments(req, args.embedder)
        elif task == "cluster":
            res = run_cluster(req, args.embedder)
        else:
            raise Refused(f"unknown task: {task}")
    except Refused as e:
        print(json.dumps({"error": str(e)}))
        return 2
    print(json.dumps(res, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
