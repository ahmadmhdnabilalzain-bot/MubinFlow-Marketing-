"""Joins between picture clips: dissolve, dip, push, slide, wipe, zoom,
whip (with directional motion blur), light leak and luma fade."""
import math

import bpy
from util import key, key_input, link, new_group

DIRS = {"left": (-1, 0), "right": (1, 0), "up": (0, 1), "down": (0, -1)}


def _anim(strip, prop, f0, a, f1, b, interp="BEZIER"):
    key(strip, prop, f0, a, interp)
    key(strip, prop, f1, b, interp)


def _shift(job, top, f0, f1, vec, a, b, ease="BEZIER"):
    """Moves `top`'s offset along `vec` from a to b times the frame."""
    w, h = job["canvas"]["width"], job["canvas"]["height"]
    t = top.transform
    bx, by = t.offset_x, t.offset_y
    for f, k in ((f0, a), (f1, b)):
        key(t, "offset_x", f, bx + vec[0] * w * k, ease)
        key(t, "offset_y", f, by + vec[1] * h * k, ease)


def _scale(top, f0, f1, a, b):
    t = top.transform
    s = t.scale_x
    for f, k in ((f0, a), (f1, b)):
        key(t, "scale_x", f, s * k, "BEZIER")
        key(t, "scale_y", f, s * k, "BEZIER")


def _cross(st, prev, cur, f0, n, ch, name="x"):
    return st.new_effect(name, "CROSS", ch, frame_start=f0, length=n,
                         input1=prev, input2=cur)


def _adjust(st, name, ch, f0, n, group):
    a = st.new_effect(name, "ADJUSTMENT", ch, frame_start=f0, length=n)
    m = a.modifiers.new(name, "COMPOSITOR")
    m.node_group = group
    return a


def _blur_group(name, f0, n, zoom):
    """A directional blur whose amount rises and falls over the join."""
    nt, gin, gout = new_group(name)
    d = nt.nodes.new("CompositorNodeDBlur")
    d.inputs["Samples"].default_value = 24
    link(nt, gin, d)
    link(nt, d, gout)
    amount = d.inputs["Scale" if zoom else "Amount"]
    peak = 0.6 if zoom else 0.35
    for f, v in ((f0, 0.0), (f0 + n // 2, peak), (f0 + n, 0.0)):
        key_input(amount, f, v)
    return nt


def dissolve(job, st, p, c, top, ch, n):
    _cross(st, p, top, c["start"], n, ch)


def dip(job, st, p, c, top, ch, n):
    f0, mid = c["start"], c["start"] + n // 2
    col = c["join"]["props"].get("color", [0, 0, 0])
    s = st.new_effect("dip-" + c["id"], "COLOR", ch, frame_start=f0,
                      length=n)
    s.color = col
    for f, v in ((f0, 0.0), (mid, 1.0), (f0 + n, 0.0)):
        key(s, "blend_alpha", f, v, "LINEAR")
    key(top, "blend_alpha", f0, 0.0, "CONSTANT")
    key(top, "blend_alpha", mid, 1.0, "CONSTANT")


def _vec(c):
    return DIRS[c["join"]["props"].get("direction", "left")]


def push(job, st, p, c, top, ch, n):
    f0, f1, v = c["start"], c["start"] + n, _vec(c)
    _shift(job, top, f0, f1, v, 1, 0)
    _shift(job, p, f0, f1, v, 0, -1)


def slide(job, st, p, c, top, ch, n):
    _shift(job, top, c["start"], c["start"] + n, _vec(c), 1, 0)


def wipe(job, st, p, c, top, ch, n):
    w = st.new_effect("wipe-" + c["id"], "WIPE", ch, frame_start=c["start"],
                      length=n, input1=p, input2=top)
    w.transition_type = "SINGLE"
    w.angle = math.radians(c["join"]["props"].get("angle", 0))
    w.blur_width = c["join"]["props"].get("softness", 0.15)


def zoom(job, st, p, c, top, ch, n):
    f0, f1 = c["start"], c["start"] + n
    _cross(st, p, top, f0, n, ch)
    _scale(p, f0, f1, 1.0, 1.7)
    _scale(top, f0, f1, 0.55, 1.0)
    _adjust(st, "zb-" + c["id"], ch + 1, f0, n,
            _blur_group("zb-" + c["id"], f0, n, True))


def whip(job, st, p, c, top, ch, n):
    f0, f1, v = c["start"], c["start"] + n, _vec(c)
    _shift(job, top, f0, f1, v, 1.4, 0)
    _shift(job, p, f0, f1, v, 0, -1.4)
    nt = _blur_group("wb-" + c["id"], f0, n, False)
    nt.nodes["Directional Blur"].inputs["Direction"].default_value = (
        0.0 if v[0] else 90.0)
    _adjust(st, "wb-" + c["id"], ch + 1, f0, n, nt)


def leak(job, st, p, c, top, ch, n):
    f0, f1 = c["start"], c["start"] + n
    _cross(st, p, top, f0, n, ch)
    col = st.new_effect("leak-" + c["id"], "COLOR", ch + 1, frame_start=f0,
                        length=n)
    col.color = c["join"]["props"].get("color", [1.0, 0.55, 0.2])
    col.transform.scale_x = 0.45
    w = job["canvas"]["width"]
    _anim(col.transform, "offset_x", f0, -w * 0.6, f1, w * 0.6)
    blur = st.new_effect("leakb-" + c["id"], "GAUSSIAN_BLUR", ch + 2,
                         frame_start=f0, length=n, input1=col)
    blur.size_x = blur.size_y = 220
    blur.blend_type = "ADD"
    for f, v in ((f0, 0.0), (f0 + n // 2, 1.0), (f1, 0.0)):
        key(blur, "blend_alpha", f, v, "LINEAR")


def _ramp_image(job):
    """A diagonal luma ramp the size of the canvas."""
    w, h = job["canvas"]["width"], job["canvas"]["height"]
    img = bpy.data.images.new("lumaramp", w, h)
    px = []
    for y in range(h):
        for x in range(w):
            v = (x / w * 0.7 + y / h * 0.3)
            px += [v, v, v, 1.0]
    img.pixels.foreach_set(px)
    return img


def _luma_group(job, name, f0, n):
    nt, gin, gout = new_group(name)
    im = nt.nodes.new("CompositorNodeImage")
    im.image = _ramp_image(job)
    lm = nt.nodes.new("CompositorNodeLumaMatte")
    sa = nt.nodes.new("CompositorNodeSetAlpha")
    link(nt, im, lm)
    link(nt, gin, sa)
    nt.links.new(lm.outputs[1], sa.inputs["Alpha"])
    link(nt, sa, gout)
    for f, a, b in ((f0, 1.0, 1.0), (f0 + n, -0.1, 0.0)):
        key_input(lm.inputs["Minimum"], f, a)
        key_input(lm.inputs["Maximum"], f, b + 0.1)
    return nt


def luma(job, st, p, c, top, ch, n):
    g = _luma_group(job, "luma-" + c["id"], c["start"], n)
    m = top.modifiers.new("luma", "COMPOSITOR")
    m.node_group = g


KINDS = {"dissolve": dissolve, "dip": dip, "push": push, "slide": slide,
         "wipe": wipe, "zoom": zoom, "whip": whip, "light-leak": leak,
         "luma": luma}


def make_joins(job, st, placed):
    base = 2 * len(placed) + 1
    for i, (c, top) in enumerate(placed):
        j = c["join"]
        if i == 0 or not j:
            continue
        KINDS[j["kind"]](job, st, placed[i - 1][1], c, top,
                         base + (i % 3) * 3, c["joinFrames"])
