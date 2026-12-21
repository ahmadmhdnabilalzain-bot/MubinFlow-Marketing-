#!/usr/bin/env python3
"""Free local reranker for the knowledge search (W-RETRIEVAL).

Reads JSON on stdin: [{"id": ..., "q": "...", "cands": [{"id": ...,
"text": "..."}]}]; writes {"<id>": [candidate ids, best first]} on
stdout and the mean milliseconds a query took on stderr. CPU only, no
API key, no paid call. Off by default: the knowledge search does not
call it unless the runtime below is present (tools/lib/rerank-client.mjs
starts it with --serve and falls back to filtered BM25 with a warning
when it is missing).

  python3 tools/rerank.py            batch: JSON in, order out
  python3 tools/rerank.py --serve    one JSON line in, {"scores": [...]}
                                     out, the model loaded once
  python3 tools/rerank.py --prefetch download the model, then exit
  python3 tools/rerank.py --check    load it, print ok: the start-up check

Pinned: onnxruntime==1.29.0 tokenizers==0.21.4 numpy==2.5.3
Models: see MODELS below (bge-reranker-base, then MiniLM as the
fallback), pinned revisions, 8-bit onnx, fetched once, not vendored.
"""
import json
import os
import sys
import time

import numpy as np
import onnxruntime as ort
from huggingface_hub import hf_hub_download
from tokenizers import Tokenizer

# The model: bge-reranker-base (multilingual, 8-bit onnx, about 280 MB)
# first; MiniLM (English, 23 MB) when the first is missing or will not
# load. The model in use is reported on the ready line, never silently.
MODELS = [
    ("Xenova/bge-reranker-base", "280bcc27a84e0b898c251e06fddb25171bd9b101",
     "onnx/model_quantized.onnx", 192),
    ("cross-encoder/ms-marco-MiniLM-L-6-v2",
     "233902d25c440f23af6f7d6e94d2946bac0bee0a",
     "onnx/model_quint8_avx2.onnx", 128),
]
MAXLEN = 256  # replaced by the loaded model's length


def load_one(repo, rev, file):
    tok = Tokenizer.from_file(hf_hub_download(repo, "tokenizer.json",
                                              revision=rev))
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 4
    sess = ort.InferenceSession(hf_hub_download(repo, file, revision=rev),
                                opts, providers=["CPUExecutionProvider"])
    return tok, sess


def load(prefer=None):
    """(tokenizer, session, model name, why-not-the-first or "")."""
    global MAXLEN
    why = ""
    for i, (repo, rev, file, width) in enumerate(MODELS):
        if prefer and prefer not in repo:
            continue
        try:
            tok, sess = load_one(repo, rev, file)
            MAXLEN = width
            return tok, sess, repo, why
        except Exception as e:  # the next model, with the reason kept
            why = f"{repo} not loaded: {str(e)[:100]}"
    raise RuntimeError(why or "no reranker model")


def pad(rows, width, fill=0):
    return np.array([(r[:width] + [fill] * width)[:width] for r in rows],
                    dtype=np.int64)


def scores(tok, sess, item):
    # the loaded model's own length
    enc = [tok.encode(item["q"], c["text"][:MAXLEN * 5])
           for c in item["cands"]]
    width = min(MAXLEN, max(len(e.ids) for e in enc))
    feed = {"input_ids": pad([e.ids for e in enc], width, 1),
            "attention_mask": pad([e.attention_mask for e in enc], width),
            "token_type_ids": pad([e.type_ids for e in enc], width)}
    names = {i.name for i in sess.get_inputs()}
    feed = {k: v for k, v in feed.items() if k in names}
    return sess.run(None, feed)[0].reshape(-1)


def rerank(tok, sess, item):
    sc = scores(tok, sess, item)
    return [item["cands"][i]["id"] for i in np.argsort(-sc)]


def serve():
    tok, sess, model, why = load(os.environ.get("RERANK_MODEL"))
    print(json.dumps({"ready": True, "model": model, "fallback": why}),
          flush=True)
    for line in sys.stdin:
        try:
            item = json.loads(line)
            out = {"scores": [float(x) for x in scores(tok, sess, item)]}
        except Exception as e:  # never silent: the client reads it
            out = {"error": str(e)[:200]}
        print(json.dumps(out), flush=True)


def main():
    if "--serve" in sys.argv:
        return serve()
    if "--prefetch" in sys.argv:
        for repo, rev, file, _ in MODELS:
            load_one(repo, rev, file)
        return None
    if "--check" in sys.argv:
        _, _, model, why = load()
        print("ok", model, why)
        return None
    tok, sess, _, _ = load(os.environ.get("RERANK_MODEL"))
    items = json.load(sys.stdin)
    out, ms = {}, []
    for item in items:
        t0 = time.time()
        out[item["id"]] = rerank(tok, sess, item)
        ms.append(1000 * (time.time() - t0))
    json.dump(out, sys.stdout)
    print(f"mean {np.mean(ms):.0f} ms, p95 {np.percentile(ms, 95):.0f} ms "
          f"a query", file=sys.stderr)


if __name__ == "__main__":
    main()
