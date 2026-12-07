"""Picture and film layers with transparency over the film. The files
come from the studio: a still (PNG), a PNG sequence or a movie."""
import os

from util import key


def _add(st, la, ch):
    files = la["files"]
    if la["kind"] == "movie":
        return st.new_movie(la["id"], files[0], ch, la["start"])
    s = st.new_image(la["id"], files[0], ch, la["start"])
    for f in files[1:]:
        s.elements.append(os.path.basename(f))
    return s


def make_layers(job, st):
    ch = 2 * len(job["clips"]) + 14
    for i, la in enumerate(job["layers"]):
        s = _add(st, la, ch + i)
        s.blend_type = "ALPHA_OVER"
        s.right_handle = la["start"] + la["frames"]
        for f, v in la.get("opacity", []):
            key(s, "blend_alpha", f, v, "LINEAR")
