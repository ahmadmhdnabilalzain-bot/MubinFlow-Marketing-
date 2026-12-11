"""Aesthetic head after improved-aesthetic-predictor (Apache-2.0).
The head is a small network over CLIP ViT-L/14 image embeddings (MIT).
It scores average liking from AVA, SAC and logo data; it does not
score brand fit. Weights are fetched only when asked, into a cache
folder outside the repository, and are checked against a pinned hash."""
import hashlib
import os
import urllib.request

HEAD_NAME = "sac+logos+ava1-l14-linearMSE.pth"
HEAD_SHA256 = (
    "21dd590f3ccdc646f0d53120778b296013b096a035a2718c9cb0d511bff0f1e0")
HEAD_URL = (
    "https://github.com/christophschuhmann/"
    "improved-aesthetic-predictor/raw/main/" + HEAD_NAME.replace(
        "+", "%2B"))


def cache_dir():
    base = os.environ.get("IMAGE_SCORE_CACHE")
    if not base:
        home = os.environ.get("XDG_CACHE_HOME") or os.path.join(
            os.path.expanduser("~"), ".cache")
        base = os.path.join(home, "mubinflow", "image-score")
    return base


def head_path():
    return os.path.join(cache_dir(), HEAD_NAME)


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def head_available():
    p = head_path()
    return os.path.isfile(p) and sha256(p) == HEAD_SHA256


def download_head():
    """Fetch the head once, keep it only if the hash matches."""
    os.makedirs(cache_dir(), exist_ok=True)
    tmp = head_path() + ".part"
    urllib.request.urlretrieve(HEAD_URL, tmp)
    if sha256(tmp) != HEAD_SHA256:
        os.remove(tmp)
        raise ValueError("head weights do not match the pinned hash")
    os.replace(tmp, head_path())
    return head_path()


_STATE = {}


def _load():
    if "model" in _STATE:
        return _STATE
    import open_clip  # type: ignore
    import torch
    from torch import nn
    head = nn.Sequential(
        nn.Linear(768, 1024), nn.Dropout(0.2),
        nn.Linear(1024, 128), nn.Dropout(0.2),
        nn.Linear(128, 64), nn.Dropout(0.1),
        nn.Linear(64, 16), nn.Linear(16, 1))
    raw = torch.load(head_path(), map_location="cpu",
                     weights_only=True)
    head.load_state_dict({k.removeprefix("layers."): v
                          for k, v in raw.items()})
    head.eval()
    clip, _, prep = open_clip.create_model_and_transforms(
        "ViT-L-14-quickgelu", pretrained="openai")
    clip.eval()
    _STATE.update(model=clip, prep=prep, head=head, torch=torch)
    return _STATE


def score(path):
    """Raw head output for one picture (about 1..10)."""
    from PIL import Image
    s = _load()
    torch = s["torch"]
    img = s["prep"](Image.open(path).convert("RGB")).unsqueeze(0)
    with torch.no_grad():
        emb = s["model"].encode_image(img)
        emb = emb / emb.norm(dim=-1, keepdim=True).clamp_min(1e-12)
        return float(s["head"](emb.float()).item())
