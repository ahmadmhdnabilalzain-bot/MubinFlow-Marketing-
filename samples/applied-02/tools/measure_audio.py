# Sound measures on the exported file and the stems. Writes work/m-audio.json.
import json, re, subprocess, sys, numpy as np

SR = 48000
lang = sys.argv[1] if len(sys.argv) > 1 else "en"
SRC = f"out/rimal-reel-{lang}-master.mp4"
GAIN = float(open("work/audio/master-gain.txt").read())
G = {"bed": 1.0, "accents": 1.1, "ambience": 0.4}
cues = json.load(open("work/audio/cues.json"))


def ff(args):
    return subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats"] + args,
        capture_output=True,
        text=True,
    ).stderr


def ebur(path, af=""):
    t = ff(["-i", path, "-af", af + "ebur128=peak=true", "-f", "null", "-"])
    s = t.split("Summary")[1]
    g = lambda k: float(re.search(k + r":\s+(-?[\d.]+)", s).group(1))
    allm = [
        float(x) for x in re.findall(r"M:\s*(-?[\d.]+)", t.split("Summary")[0])
    ]
    shorts = [
        float(x) for x in re.findall(r"S:\s*(-?[\d.]+)", t.split("Summary")[0])
    ]
    return dict(
        I=g("I"),
        LRA=g("LRA"),
        TP=g("Peak"),
        S_max=max(shorts) if shorts else None,
        M=allm,
    )


def pcm(path, ch=2):
    r = subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-i",
            path,
            "-f",
            "f32le",
            "-ac",
            str(ch),
            "-ar",
            str(SR),
            "-",
        ],
        capture_output=True,
    )
    return np.frombuffer(r.stdout, np.float32).reshape(-1, ch)


out = {"lang": lang}
st = ebur(SRC)
out["stereo"] = {k: st[k] for k in ("I", "LRA", "TP", "S_max")}
mono = ebur(SRC, "pan=stereo|c0=0.5*c0+0.5*c1|c1=0.5*c0+0.5*c1,")
out["mono_sum"] = {
    "I": mono["I"],
    "diff_LU": round(abs(mono["I"] - st["I"]), 2),
}
x = pcm(SRC)
out["samples"] = int(len(x))
absx = np.abs(x).max(axis=1)
run = 0
mx = 0
for v in absx >= 0.999:
    run = run + 1 if v else 0
    mx = max(mx, run)
out["clip_max_run"] = mx
nz = np.where(absx > 10 ** (-60 / 20))[0]
out["head_silence_s"] = round(float(nz[0] / SR), 3)
out["tail_silence_s"] = round(float((len(absx) - 1 - nz[-1]) / SR), 3)
out["head_rms_first_0_4s_dB"] = round(
    float(20 * np.log10(np.sqrt((x[: int(0.4 * SR)] ** 2).mean()) + 1e-9)), 1
)
# Clicks: first-difference spikes not within 100 ms after a designed
# onset (noise bursts spike by nature).
dd = np.abs(np.diff(x[:, 0]))
idx = np.where(dd > 0.25)[0]
ev = np.array(json.load(open("work/audio/events.json")))
ev_s = np.sort(ev)


def designed(i):
    t = i / SR
    k = np.searchsorted(ev_s, t)
    return any(0 <= t - ev_s[j] <= 0.1 for j in (k - 1, k - 2) if j >= 0)


bad = [int(i) for i in idx if not designed(i)]
out["click_candidates_off_event"] = len(bad)
out["click_candidates_on_designed_onset"] = int(len(idx) - len(bad))


# Stems with the mix gains (measured solo, before the bus limiter).
def gained(k):
    db = 20 * np.log10(G[k]) + GAIN
    f = f"work/audio/g-{k}.wav"
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-i",
            f"work/audio/{k}.wav",
            "-af",
            f"volume={db}dB",
            "-c:a",
            "pcm_f32le",
            f,
        ],
        check=True,
    )
    return f


files = {k: gained(k) for k in G}
stems = {k: ebur(files[k]) for k in G}
out["stems"] = {k: {"I": stems[k]["I"], "TP": stems[k]["TP"]} for k in G}
out["ambience_below_bed_dB"] = round(
    stems["bed"]["I"] - stems["ambience"]["I"], 1
)


def window(f, t0, d=0.6):
    t = ff(
        [
            "-ss",
            str(max(0, t0)),
            "-t",
            str(d),
            "-i",
            f,
            "-af",
            "ebur128",
            "-f",
            "null",
            "-",
        ]
    )
    ms = [
        float(v) for v in re.findall(r"M:\s*(-?[\d.]+)", t.split("Summary")[0])
    ]
    return max(ms) if ms else None


gaps = []
for c in cues:
    if c["layer"] != "accent" or c["id"].startswith("R"):
        continue
    t0 = c["frame"] / 30 - 0.1
    a = window(files["accents"], t0)
    b = window(files["bed"], t0)
    gaps.append(
        dict(
            id=c["id"],
            frame=c["frame"],
            accent_M=a,
            bed_M=b,
            gap_dB=None if a is None or b is None else round(a - b, 1),
        )
    )
out["accent_to_bed"] = gaps

# Onsets: first sample of the accent stem above -40 dB of its own peak.
ac = (
    pcm(f"work/audio/accents.wav", 1)[:, 0]
    if False
    else pcm("work/audio/accents.wav")[:, 0]
)
env = np.abs(ac)
thr = env.max() * 10 ** (-18 / 20)
ons = []
for c in cues:
    if c["layer"] != "accent" or c["id"].startswith("R"):
        continue
    a0 = int((c["frame"] / 30 - 0.08) * SR)
    seg = env[a0 : a0 + int(0.25 * SR)]
    k = np.argmax(seg > thr)
    t = (a0 + k) / SR
    ons.append(
        dict(
            id=c["id"],
            cue_frame=c["frame"],
            onset_s=round(t, 4),
            onset_frame=round(t * 30, 2),
            error_frames=round(t * 30 - c["frame"], 2),
        )
    )
out["onsets"] = ons
json.dump(out, open(f"work/m-audio-{lang}.json", "w"), indent=1)
print(
    json.dumps(
        {
            k: out[k]
            for k in (
                "stereo",
                "mono_sum",
                "clip_max_run",
                "head_silence_s",
                "tail_silence_s",
                "click_candidates_off_event",
                "ambience_below_bed_dB",
            )
        },
        indent=0,
    )
)
print(gaps)
print(ons)
