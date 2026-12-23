"""The pinned free models of the knowledge search: repository,
revision and the SHA-256 of every file read. A file that does not match
is refused, never used."""
import hashlib

from huggingface_hub import hf_hub_download

PINS = {
    "Xenova/multilingual-e5-small": {
        "revision": "761b726dd34fb83930e26aab4e9ac3899aa1fa78",
        "files": {
            "onnx/model_quantized.onnx":
                "f80102d3f2a1229f387d3c81909990d8945513e347b0eab049f7de3c6f98c193",
            "tokenizer.json":
                "0b44a9d7b51c3c62626640cda0e2c2f70fdacdc25bbbd68038369d14ebdf4c39",
        },
    },
    "Xenova/bge-small-en-v1.5": {
        "revision": "ea104dacec62c0de699686887e3f920caeb4f3e3",
        "files": {
            "onnx/model_quantized.onnx":
                "6c9c6101a956d62dfb5e7190c538226c0c5bb9cb27b651234b6df063ee7dbfe4",
            "tokenizer.json":
                "d241a60d5e8f04cc1b2b3e9ef7a4921b27bf526d9f6050ab90f9267a1f9e5c66",
        },
    },
    "Xenova/bge-reranker-base": {
        "revision": "280bcc27a84e0b898c251e06fddb25171bd9b101",
        "files": {
            "onnx/model_quantized.onnx":
                "dd98f3e67837d23210a6b7550c08cced4f61845b940ac45be3565840a10f3244",
            "tokenizer.json":
                "48564c5c7d3fa64d85d95e65414a542385f88b0f128fd8d4163fd7a57f2be05c",
        },
    },
    "cross-encoder/ms-marco-MiniLM-L-6-v2": {
        "revision": "233902d25c440f23af6f7d6e94d2946bac0bee0a",
        "files": {
            "onnx/model_quint8_avx2.onnx":
                "c80a8b34256ea453093d612e3ac48d3d965a0c0a48c7906709af8b8e28461bf9",
            "tokenizer.json":
                "d241a60d5e8f04cc1b2b3e9ef7a4921b27bf526d9f6050ab90f9267a1f9e5c66",
        },
    },
}


def fetch(repo, name):
    """The local path of a pinned file, its hash checked."""
    pin = PINS[repo]
    path = hf_hub_download(repo, name, revision=pin["revision"])
    digest = hashlib.sha256()
    with open(path, "rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            digest.update(block)
    if digest.hexdigest() != pin["files"][name]:
        raise RuntimeError(f"{repo} {name}: hash does not match the pin")
    return path
