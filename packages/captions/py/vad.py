"""Speech and silence with Silero VAD (MIT)."""
import importlib


def _spans(stamps: list[dict], rate: int) -> list[dict]:
    return [{"start": round(s["start"] / rate, 3),
             "end": round(s["end"] / rate, 3)} for s in stamps
            if s["end"] > s["start"]]


def speech_spans(audio: str, min_silence_ms: int = 300) -> dict:
    sv = importlib.import_module("silero_vad")
    rate = 16000
    clip = sv.read_audio(audio, sampling_rate=rate)
    stamps = sv.get_speech_timestamps(
        clip, sv.load_silero_vad(), sampling_rate=rate,
        min_silence_duration_ms=min_silence_ms,
        speech_pad_ms=60)
    return {"version": 1, "duration": round(len(clip) / rate, 3),
            "spans": _spans(stamps, rate)}
