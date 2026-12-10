"""Cut-out (matte) of a subject: our own code around an open model.

Model: BiRefNet, "Bilateral Reference for High-Resolution Dichotomous
Image Segmentation" (Zheng et al., CAAI AIR 2024). Code and weights
are both marked MIT: https://github.com/ZhengPeng7/BiRefNet/blob/main/
LICENSE (read 2026-12-10) and the licence field of the model cards
https://huggingface.co/ZhengPeng7/BiRefNet and
https://huggingface.co/onnx-community/BiRefNet-ONNX (read 2026-12-10).
We run the ONNX export (onnx/model.onnx, sha256 below) with
onnxruntime (MIT). The card says the standard weights are trained on
the DIS5K training set; that set's own terms were not read, so this
is NOT a claim that every use is cleared: the lead decides (see the
report). Nothing of BiRefNet's code is copied; the edge work below
(guided filter, foreground colour) is written from the published
methods: He et al., "Guided Image Filtering" (2013); Germer et al.,
"Fast Multi-Level Foreground Estimation" (2021), by blur and fusion.
"""
import hashlib
import numpy as np
from PIL import Image

MODEL_SHA256 = ("58f621f00f5d756097615970a88a791584600dcf7c45b18a0a62"
                "67535a1ebd3c")
MODEL_URL = ("https://huggingface.co/onnx-community/BiRefNet-ONNX/"
             "resolve/main/onnx/model.onnx")
SIDE = 1024
MEAN = np.array([0.485, 0.456, 0.406], np.float32)
STD = np.array([0.229, 0.224, 0.225], np.float32)


def check_model(path, verify=True):
    """Refuses weights that are not the pinned file."""
    if not verify:
        return
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(1 << 24), b""):
            h.update(b)
    if h.hexdigest() != MODEL_SHA256:
        raise ValueError("the model file is not the pinned BiRefNet "
                         "ONNX (sha256 differs)")


def load_session(path, threads=0, gpu=False):
    """CPU always; the GPU first when asked and there is one."""
    import onnxruntime as ort
    o = ort.SessionOptions()
    # Without these the peak grows past the memory a small host has.
    o.enable_cpu_mem_arena = False
    o.enable_mem_pattern = False
    if threads:
        o.intra_op_num_threads = threads
    want = ["CUDAExecutionProvider"] if gpu else []
    have = ort.get_available_providers()
    return ort.InferenceSession(path, o, providers=[
        p for p in want if p in have] + ["CPUExecutionProvider"])


def raw_alpha(sess, rgb):
    """Soft alpha, 0..1, at the picture's own size."""
    h, w = rgb.shape[:2]
    small = Image.fromarray(rgb).resize((SIDE, SIDE), Image.BILINEAR)
    x = (np.asarray(small, np.float32) / 255 - MEAN) / STD
    x = x.transpose(2, 0, 1)[None].astype(np.float32)
    name = sess.get_inputs()[0].name
    y = sess.run(None, {name: x})[0][0, 0]
    y = 1 / (1 + np.exp(-y))
    big = Image.fromarray(y.astype(np.float32), "F").resize(
        (w, h), Image.BICUBIC)
    return np.clip(np.asarray(big, np.float32), 0, 1)


def box(a, r):
    """Mean over a (2r+1) square, edges by clamping."""
    p = np.pad(a, [(r + 1, r), (r + 1, r)] + [(0, 0)] * (a.ndim - 2),
               mode="edge").astype(np.float64)
    c = p.cumsum(0).cumsum(1)
    s = c[2 * r + 1:, 2 * r + 1:] - c[:-2 * r - 1, 2 * r + 1:] \
        - c[2 * r + 1:, :-2 * r - 1] + c[:-2 * r - 1, :-2 * r - 1]
    return (s / (2 * r + 1) ** 2).astype(np.float32)


def guided(guide, src, r, eps):
    """He et al.'s guided filter: src follows the guide's edges."""
    mg, ms = box(guide, r), box(src, r)
    cov = box(guide * src, r) - mg * ms
    a = cov / (box(guide * guide, r) - mg * mg + eps)
    b = ms - a * mg
    return box(a, r) * guide + box(b, r)


def refine(rgb, alpha, r=0, eps=1e-4):
    """Snaps the soft alpha to the picture's real edges (hair)."""
    r = r or max(4, round(max(alpha.shape) / 250))
    g = (np.asarray(rgb, np.float32) @ [0.299, 0.587, 0.114]) / 255
    return np.clip(guided(g.astype(np.float32), alpha, r, eps), 0, 1)


def foreground(rgb, alpha):
    """The subject's own colour where alpha is partial, so no halo
    of the old background is left at the edge."""
    img = np.asarray(rgb, np.float32) / 255
    a = alpha[..., None]
    f = img
    for r in (max(3, round(max(alpha.shape) / 40)), 3):
        ba = box(alpha, r)[..., None]
        bf = box(img * a, r) / (ba + 1e-5)
        bb = box(img * (1 - a), r) / (1 - ba + 1e-5)
        f = np.clip(bf + a * (img - a * bf - (1 - a) * bb), 0, 1)
        img = f
    return f


def cut(rgb, alpha):
    """RGBA uint8 with clean edges, and the alpha as uint8."""
    f = foreground(rgb, alpha)
    out = np.dstack([f, alpha[..., None]])
    return (out * 255 + 0.5).astype(np.uint8)
