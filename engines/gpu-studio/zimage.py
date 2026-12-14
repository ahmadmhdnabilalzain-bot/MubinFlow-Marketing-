"""Z-Image-Turbo through diffusers: bf16, 9 steps, guidance 0.

The pipeline is loaded once per worker and kept. torch and diffusers
are imported late so the validation tests need neither.
"""
import io
import time

from studio_jobs import MODEL, REVISION

_PIPE = None


def load(hf_home):
    """Load the pipeline once; weights come from the volume's cache."""
    global _PIPE
    if _PIPE is None:
        import torch
        from diffusers import ZImagePipeline
        _PIPE = ZImagePipeline.from_pretrained(
            MODEL, revision=REVISION, torch_dtype=torch.bfloat16,
            cache_dir=hf_home,
            low_cpu_mem_usage=False)
        _PIPE.to("cuda")
    return _PIPE


def generate(job, hf_home):
    """Make one picture; returns (PIL image, seconds)."""
    import torch
    pipe = load(hf_home)
    gen = torch.Generator("cuda").manual_seed(job["seed"])
    t0 = time.time()
    out = pipe(prompt=job["prompt"], width=job["width"],
               height=job["height"], num_inference_steps=job["steps"],
               guidance_scale=0.0, generator=gen)
    return out.images[0], time.time() - t0


def encode(image, limit):
    """PNG if it fits `limit` bytes, else JPEG at 95 then 90."""
    buf = io.BytesIO()
    image.save(buf, "PNG")
    if len(buf.getvalue()) <= limit:
        return "png", buf.getvalue()
    for q in (95, 90):
        buf = io.BytesIO()
        image.convert("RGB").save(buf, "JPEG", quality=q)
        if len(buf.getvalue()) <= limit:
            return "jpg", buf.getvalue()
    raise ValueError("the picture does not fit the 10 MB result limit")
