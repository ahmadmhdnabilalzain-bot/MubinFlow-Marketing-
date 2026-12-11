"""Embedders behind one small port: texts in, unit vectors out.

"e5" is the real model (multilingual-e5-small, MIT weights, handles
Arabic). "hash" is a char n-gram hashing embedder that needs no weights
and no network: tests and offline checks use it.
"""
import hashlib
import numpy as np

E5_NAME = "intfloat/multilingual-e5-small"
HASH_DIM = 512


def _norm(m: np.ndarray) -> np.ndarray:
    n = np.linalg.norm(m, axis=1, keepdims=True)
    return m / np.where(n == 0, 1, n)


def hash_embed(texts: list[str]) -> np.ndarray:
    out = np.zeros((len(texts), HASH_DIM), dtype=np.float64)
    for i, t in enumerate(texts):
        s = " " + " ".join(t.lower().split()) + " "
        for n in (3, 4):
            for j in range(len(s) - n + 1):
                h = hashlib.md5(s[j:j + n].encode()).digest()
                out[i, int.from_bytes(h[:4], "big") % HASH_DIM] += 1.0
    return _norm(out)


def e5_embed(texts: list[str]) -> np.ndarray:
    from sentence_transformers import SentenceTransformer
    model = SentenceTransformer(E5_NAME)
    vecs = model.encode([f"query: {t}" for t in texts],
                        normalize_embeddings=True)
    return np.asarray(vecs, dtype=np.float64)


def embed(texts: list[str], kind: str) -> np.ndarray:
    if kind == "hash":
        return hash_embed(texts)
    if kind == "e5":
        return e5_embed(texts)
    raise ValueError(f"unknown embedder: {kind}")
