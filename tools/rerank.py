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
Model: cross-encoder/ms-marco-MiniLM-L-6-v2, revision below, the
8-bit onnx file (about 23 MB, fetched once, not vendored).
"""
import json
import sys
import time

import numpy as np
import onnxruntime as ort
from huggingface_hub import hf_hub_download
from tokenizers import Tokenizer

REPO = "cross-encoder/ms-marco-MiniLM-L-6-v2"
REV = "233902d25c440f23af6f7d6e94d2946bac0bee0a"
FILE = "onnx/model_quint8_avx2.onnx"
MAXLEN = 128  # tokens a pair is cut to; 256 doubles the time


def load():
    tok = Tokenizer.from_file(hf_hub_download(REPO, "tokenizer.json",
                                              revision=REV))
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 4
    sess = ort.InferenceSession(hf_hub_download(REPO, FILE, revision=REV),
                                opts, providers=["CPUExecutionProvider"])
    return tok, sess


def pad(rows, width, fill=0):
    return np.array([(r[:width] + [fill] * width)[:width] for r in rows],
                    dtype=np.int64)


def scores(tok, sess, item):
    enc = [tok.encode(item["q"], c["text"][:MAXLEN * 5])
           for c in item["cands"]]
    width = min(MAXLEN, max(len(e.ids) for e in enc))
    feed = {"input_ids": pad([e.ids for e in enc], width, 1),
            "attention_mask": pad([e.attention_mask for e in enc], width),
            "token_type_ids": pad([e.type_ids for e in enc], width)}
    return sess.run(None, feed)[0].reshape(-1)


def rerank(tok, sess, item):
    sc = scores(tok, sess, item)
    return [item["cands"][i]["id"] for i in np.argsort(-sc)]


def serve():
    tok, sess = load()
    print(json.dumps({"ready": True}), flush=True)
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
        load()
        return None
    if "--check" in sys.argv:
        load()
        print("ok")
        return None
    tok, sess = load()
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
