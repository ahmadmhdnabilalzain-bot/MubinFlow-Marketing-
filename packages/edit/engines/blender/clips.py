"""Picture clips: trims, speed, ramps, holds, reverse and reframes.

Speed and ramps are retiming keys on the movie strip (content frame
against timeline frame); a hold is a speed effect of zero.
"""
import bpy


def _place(st, c, channel):
    """The movie strip, trimmed to its source range, at c['start']."""
    lo, hi = c["inFrame"], c["outFrame"]
    m = st.new_movie(c["id"], c["file"], channel, c["start"] - lo)
    m.content_trim_start = lo
    m.content_trim_end = max(0, c["srcFrames"] - hi)
    m.use_reverse_frames = c["reverse"]
    return m


def _retime(m, c):
    """Moves retiming keys so content runs at the planned speed."""
    ks = m.retiming_keys
    left = m.left_handle
    pairs = list(c["retime"])
    if len(pairs) == 2:  # the first key added makes the end keys too
        cf, rf = pairs[1]
        pairs.insert(1, (cf // 2, round(rf * (cf // 2) / cf)))
    for cf, _ in pairs[1:-1]:
        ks.add(timeline_frame=left + cf)
    want = [left + rf for _, rf in pairs]
    slower = want[-1] - left > pairs[-1][0]
    idx = list(range(1, len(want)))
    for i in (reversed(idx) if slower else idx):
        ks[i].timeline_frame = want[i]


def _hold(st, m, c, channel):
    """A held frame: a speed effect of zero over the clip's frames."""
    sp = st.new_effect(c["id"] + "-hold", "SPEED", channel,
                       frame_start=c["start"], length=c["frames"],
                       input1=m)
    sp.speed_control = "MULTIPLY"
    sp.speed_factor = 0.0
    return sp


def _frame(job, c, strip):
    """Scale to fill the canvas, then the reframe window."""
    w, h = job["canvas"]["width"], job["canvas"]["height"]
    sw, sh = c["srcW"], c["srcH"]
    r = c["reframe"] or {"x": 0.5, "y": 0.5, "zoom": 1.0}
    s = max(w / sw, h / sh) * r["zoom"]
    t = strip.transform
    t.scale_x = t.scale_y = s / min(w / sw, h / sh)
    t.offset_x = (0.5 - r["x"]) * sw * s
    t.offset_y = (r["y"] - 0.5) * sh * s


def make_clip(job, st, c, channel):
    """Builds clip `c`; returns (movie strip, strip that shows it)."""
    src = _place(st, c, channel)
    if c["retime"]:
        _retime(src, c)
    top = _hold(st, src, c, channel + 1) if c["hold"] else src
    top.blend_type = "ALPHA_OVER"
    _frame(job, c, top)
    return src, top
