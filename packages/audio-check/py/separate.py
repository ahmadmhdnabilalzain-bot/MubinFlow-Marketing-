"""Split a recording into voice and music stems.

Real work: nomadkaraoke/python-audio-separator (MIT) running a Demucs
model (htdemucs weights are MIT). Weights are fetched only when
--download is given. The stub backend splits by frequency with numpy
and the standard library, so tests need no network and no weights.

Prints one JSON line: {"vocals": path, "instrumental": path}.
"""
import argparse
import json
import os
import sys
import wave

import numpy as np

DEFAULT_MODEL = "htdemucs.yaml"
STUB_CUTOFF_HZ = 500.0


def read_wav(path):
    with wave.open(path, "rb") as w:
        n, ch, rate = w.getnframes(), w.getnchannels(), w.getframerate()
        if w.getsampwidth() != 2:
            raise ValueError("stub backend reads 16-bit wav only")
        data = np.frombuffer(w.readframes(n), dtype="<i2")
    return data.reshape(-1, ch).astype(np.float64), rate


def write_wav(path, data, rate):
    pcm = np.clip(np.round(data), -32768, 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(pcm.shape[1])
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(pcm.tobytes())


def stub_split(src, out):
    """High band stands in for voice, low band for music."""
    data, rate = read_wav(src)
    spec = np.fft.rfft(data, axis=0)
    freq = np.fft.rfftfreq(data.shape[0], 1.0 / rate)
    low = (freq < STUB_CUTOFF_HZ)[:, None]
    parts = {"instrumental": spec * low, "vocals": spec * ~low}
    base = os.path.splitext(os.path.basename(src))[0]
    paths = {}
    for name, s in parts.items():
        paths[name] = os.path.join(out, f"{base}_{name}.wav")
        write_wav(paths[name], np.fft.irfft(s, n=data.shape[0], axis=0),
                  rate)
    return paths


def real_split(src, out, model, download):
    from audio_separator.separator import Separator

    if not download and not model_cached(model):
        raise SystemExit("weights absent: rerun with --download")
    sep = Separator(output_dir=out, output_format="WAV",
                    model_file_dir=model_dir())
    sep.load_model(model)
    files = [os.path.join(out, f) for f in sep.separate(src)]
    return classify(files)


def model_dir():
    here = os.path.dirname(os.path.abspath(__file__))
    return os.path.join(here, "..", ".cache", "separator")


def model_cached(model):
    return os.path.exists(os.path.join(model_dir(), model))


def classify(files):
    paths = {}
    for f in files:
        low = os.path.basename(f).lower()
        if "vocals" in low:
            paths["vocals"] = f
        elif "instrumental" in low or "no_vocals" in low:
            paths["instrumental"] = f
    if len(paths) != 2:
        raise SystemExit(f"expected vocals and instrumental, got {files}")
    return paths


def main(argv=None):
    p = argparse.ArgumentParser()
    p.add_argument("input")
    p.add_argument("--out", required=True)
    p.add_argument("--model", default=DEFAULT_MODEL)
    p.add_argument("--backend", choices=["audio-separator", "stub"],
                   default="audio-separator")
    p.add_argument("--download", action="store_true")
    a = p.parse_args(argv)
    os.makedirs(a.out, exist_ok=True)
    if a.backend == "stub":
        paths = stub_split(a.input, a.out)
    else:
        paths = real_split(a.input, a.out, a.model, a.download)
    print(json.dumps(paths))
    return 0


if __name__ == "__main__":
    sys.exit(main())
