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
Models (pins and hashes in tools/model_pins.py), chosen with --model:
  e5   Xenova/multilingual-e5-small, 8-bit onnx, about 118 MB, English
       and Arabic (the default); wants "query: " and "passage: ".
  bge  Xenova/bge-small-en-v1.5, 8-bit onnx, about 34 MB, MIT, English;
       stronger on English asks, so both are searched.
"""
import json
import sys

import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer

from model_pins import fetch

FILE = "onnx/model_quantized.onnx"
MAXLEN = 192   # tokens a text is cut to
BATCH = 32
BGE_QUERY = "Represent this sentence for searching relevant passages: "
MODELS = {
    "e5": {"repo": "Xenova/multilingual-e5-small", "pool": "mean",
           "query": "query: ", "passage": "passage: "},
    "bge": {"repo": "Xenova/bge-small-en-v1.5", "pool": "cls",
            "query": BGE_QUERY, "passage": ""},
}


def load(name="e5"):
    spec = MODELS[name]
    tok = Tokenizer.from_file(fetch(spec["repo"], "tokenizer.json"))
    tok.enable_truncation(MAXLEN)
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 4
    sess = ort.InferenceSession(fetch(spec["repo"], FILE), opts,
                                providers=["CPUExecutionProvider"])
    return tok, sess, spec


def pad(rows, width, fill=0):
    return np.array([(r[:width] + [fill] * width)[:width] for r in rows],
                    dtype=np.int64)


def embed(model, kind, texts):
    tok, sess, spec = model
    names = {i.name for i in sess.get_inputs()}
    out = []
    for i in range(0, len(texts), BATCH):
        enc = [tok.encode(spec[kind] + t[:MAXLEN * 6])
               for t in texts[i:i + BATCH]]
        width = max(len(e.ids) for e in enc)
        ids = pad([e.ids for e in enc], width, 1)
        mask = pad([e.attention_mask for e in enc], width)
        feed = {"input_ids": ids, "attention_mask": mask,
                "token_type_ids": np.zeros_like(ids)}
        hid = sess.run(None, {k: v for k, v in feed.items()
                              if k in names})[0]
        if spec["pool"] == "cls":
            vec = hid[:, 0]
        else:
            vec = (hid * mask[..., None]).sum(1)
            vec = vec / mask.sum(1, keepdims=True)
        out.append(vec / np.linalg.norm(vec, axis=1, keepdims=True))
    return np.concatenate(out) if out else np.zeros((0, 384))


def serve(name):
    model = load(name)
    print(json.dumps({"ready": True}), flush=True)
    for line in sys.stdin:
        try:
            req = json.loads(line)
            vec = embed(model, req["kind"], req["texts"])
            out = {"vectors": [[round(float(x), 5) for x in v]
                               for v in vec]}
        except Exception as e:  # never silent: the client reads it
            out = {"error": str(e)[:200]}
        print(json.dumps(out), flush=True)


def main():
    name = "e5"
    if "--model" in sys.argv:
        name = sys.argv[sys.argv.index("--model") + 1]
    if "--serve" in sys.argv:
        return serve(name)
    for each in MODELS if "--prefetch" in sys.argv else [name]:
        load(each)
    if "--check" in sys.argv:
        for each in MODELS:
            load(each)
        print("ok")
    return None


if __name__ == "__main__":
    main()
