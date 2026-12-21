#!/usr/bin/env python3
"""Free local text embeddings for the knowledge search (W-RETRIEVAL).

Meaning-based search: a small multilingual model, so English and Arabic
asks both find their sections. CPU only, no key, no paid call.

  python3 tools/embed.py --serve     one JSON line in, one out:
      {"kind": "query"|"passage", "texts": [...]} -> {"vectors": [[...]]}
      (vectors are unit length, 384 numbers each)
  python3 tools/embed.py --prefetch  download the model, then exit
  python3 tools/embed.py --check     load it, print ok

Pinned runtime: tools/rerank-requirements.txt (the same pins).
Model: Xenova/multilingual-e5-small (the intfloat model, onnx), the
8-bit file (about 118 MB, fetched once, not vendored), at the revision
below. e5 wants "query: " and "passage: " in front of the text.
"""
import json
import sys

import numpy as np
import onnxruntime as ort
from huggingface_hub import hf_hub_download
from tokenizers import Tokenizer

REPO = "Xenova/multilingual-e5-small"
REV = "761b726dd34fb83930e26aab4e9ac3899aa1fa78"
FILE = "onnx/model_quantized.onnx"
MAXLEN = 192   # tokens a text is cut to
BATCH = 32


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


def embed(tok, sess, kind, texts):
    out = []
    for i in range(0, len(texts), BATCH):
        enc = [tok.encode(f"{kind}: {t}"[:MAXLEN * 6])
               for t in texts[i:i + BATCH]]
        width = min(MAXLEN, max(len(e.ids) for e in enc))
        ids = pad([e.ids for e in enc], width, 1)
        mask = pad([e.attention_mask for e in enc], width)
        feed = {"input_ids": ids, "attention_mask": mask,
                "token_type_ids": np.zeros_like(ids)}
        hid = sess.run(None, feed)[0]
        vec = (hid * mask[..., None]).sum(1) / mask.sum(1, keepdims=True)
        out.append(vec / np.linalg.norm(vec, axis=1, keepdims=True))
    return np.concatenate(out) if out else np.zeros((0, 384))


def serve():
    tok, sess = load()
    print(json.dumps({"ready": True}), flush=True)
    for line in sys.stdin:
        try:
            req = json.loads(line)
            vec = embed(tok, sess, req["kind"], req["texts"])
            out = {"vectors": [[round(float(x), 5) for x in v]
                               for v in vec]}
        except Exception as e:  # never silent: the client reads it
            out = {"error": str(e)[:200]}
        print(json.dumps(out), flush=True)


def main():
    if "--serve" in sys.argv:
        return serve()
    load()
    if "--check" in sys.argv:
        print("ok")
    return None


if __name__ == "__main__":
    main()
