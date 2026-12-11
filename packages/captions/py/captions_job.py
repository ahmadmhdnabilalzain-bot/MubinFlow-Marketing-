"""Captions job. Usage:
  captions_job.py transcribe --audio F --lang ar|en [--engine E]
  captions_job.py vad --audio F
  captions_job.py wer --lang ar|en --ref TEXT --hyp TEXT
One JSON line on stdout. Exit 2 with {"error": ...} for a bad request.
"""
import argparse
import json
import sys

import engines
import vad
import wer as werlib

VERSION = 1


def audio_seconds(path: str) -> float:
    import wave
    try:
        with wave.open(path) as f:
            return round(f.getnframes() / f.getframerate(), 3)
    except Exception:
        return 0.0


def do_transcribe(a) -> dict:
    got = engines.transcribe(a.audio, a.lang, a.engine, a.model)
    words = got["words"]
    end = words[-1]["end"] if words else 0.0
    out = {"version": VERSION, "language": a.lang,
           "duration": max(audio_seconds(a.audio), end), **got}
    return out


def main(argv=None) -> int:
    p = argparse.ArgumentParser()
    sub = p.add_subparsers(dest="cmd", required=True)
    t = sub.add_parser("transcribe")
    t.add_argument("--audio", required=True)
    t.add_argument("--lang", choices=["ar", "en"], required=True)
    t.add_argument("--engine", default="auto",
                   choices=["auto", "whisperx", "faster-whisper"])
    t.add_argument("--model", default="small")
    v = sub.add_parser("vad")
    v.add_argument("--audio", required=True)
    w = sub.add_parser("wer")
    w.add_argument("--lang", choices=["ar", "en"], required=True)
    w.add_argument("--ref", required=True)
    w.add_argument("--hyp", required=True)
    a = p.parse_args(argv)
    try:
        if a.cmd == "transcribe":
            out = do_transcribe(a)
        elif a.cmd == "vad":
            out = vad.speech_spans(a.audio)
        else:
            out = werlib.wer(a.ref, a.hyp, a.lang)
    except (ValueError, RuntimeError) as e:
        print(json.dumps({"error": str(e)}))
        return 2
    print(json.dumps(out, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
