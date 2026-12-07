"""Sound on several tracks: levels, fades and ducking arrive as a
plan of gain keys (seconds, linear gain) from the suite's mix plan."""
from util import key


def make_sound(job, st):
    fps = job["canvas"]["fps"]
    ch = 40
    for i, a in enumerate(job["sound"]):
        s = st.new_sound(a["id"], a["file"], ch + i, a["start"]
                         - a["inFrame"])
        s.content_trim_start = a["inFrame"]
        s.content_trim_end = max(0, s.content_duration
                                 - a["inFrame"] - a["frames"])
        for sec, g in a["keys"]:
            key(s, "volume", a["start"] + round(sec * fps), g, "LINEAR")
