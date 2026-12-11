"""Loudness and true peak, measured with FFmpeg's ebur128 filter.

The numbers follow ITU-R BS.1770 / EBU R128. Per-platform targets are
commonly cited working targets, not rules a platform publishes in one
place, and they change: check the platform before a delivery.
"""
import re
import subprocess

# name: (integrated LUFS, true peak ceiling dBTP, where it comes from)
TARGETS = {
    "youtube": (-14.0, -1.0, "commonly cited reference level"),
    "instagram": (-14.0, -1.0, "commonly cited working level"),
    "tiktok": (-14.0, -1.0, "commonly cited working level"),
    "facebook": (-14.0, -1.0, "commonly cited working level"),
    "spotify": (-14.0, -1.0, "stated normalisation level"),
    "podcast": (-16.0, -1.0, "common podcast working level"),
    "broadcast-eu": (-23.0, -1.0, "EBU R128"),
}


def measure(path: str) -> dict:
    cmd = ["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-vn",
           "-af", "ebur128=peak=true", "-f", "null", "-"]
    run = subprocess.run(cmd, capture_output=True, text=True)
    if run.returncode != 0:
        raise RuntimeError("ffmpeg could not read the audio")
    return parse(run.stderr)


def parse(text: str) -> dict:
    block = text.rsplit("Summary:", 1)
    if len(block) != 2:
        raise RuntimeError("no loudness summary in the ffmpeg output")
    s = block[1]

    def num(label: str, unit: str) -> float:
        m = re.search(rf"{label}:\s+(-?[\d.]+|-inf)\s+{unit}", s)
        if not m:
            raise RuntimeError(f"missing {label} in the summary")
        return float("-inf") if m.group(1) == "-inf" else float(m.group(1))

    return {"integrated": num("I", "LUFS"), "range": num("LRA", "LU"),
            "truePeak": num("Peak", "dBFS")}


def verdict(m: dict, name: str) -> dict:
    target, ceiling, source = TARGETS[name]
    gain = round(target - m["integrated"], 2)
    peak_after = round(m["truePeak"] + gain, 2)
    out = {"platform": name, "target": target, "ceiling": ceiling,
           "source": source, "gainDb": gain, "peakAfterGainDb": peak_after}
    if peak_after > ceiling:
        out["status"] = "limit-first"
        out["advice"] = ("Gain to the target would pass the peak ceiling:"
                         " limit the peaks, or accept a quieter mix.")
    else:
        out["status"] = "gain-only" if abs(gain) > 0.5 else "ok"
        out["advice"] = ("Within half a LU of the target." if
                         out["status"] == "ok" else "A plain gain change fits.")
    return out


def report(path: str, platforms: list) -> dict:
    m = measure(path)
    for p in platforms:
        if p not in TARGETS:
            raise ValueError(f"unknown platform: {p}")
    return {"measured": m, "platforms": [verdict(m, p) for p in platforms]}
