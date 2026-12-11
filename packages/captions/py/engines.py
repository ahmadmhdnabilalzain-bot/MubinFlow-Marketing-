"""Transcription engines. Each import is lazy, so the job starts (and
the tests run) without torch or any model on the machine."""
import importlib

MAX_WORD_SECONDS = 5.0


def _clean(raw: list[dict]) -> list[dict]:
    """Drop empty words, put the rest in order, and keep each word
    inside its own time: an end never before its start."""
    out = []
    timed = [w for w in raw
             if w["start"] is not None and w["end"] is not None]
    for w in sorted(timed, key=lambda w: w["start"]):
        text = str(w["text"] or "").strip()
        if not text:
            continue
        item = {"text": text, "start": round(float(w["start"]), 3),
                "end": round(max(float(w["end"]), float(w["start"])), 3)}
        if w.get("score") is not None:
            item["score"] = round(min(max(float(w["score"]), 0.0), 1.0), 3)
        out.append(item)
    return out


def with_whisperx(audio: str, lang: str, model: str) -> list[dict]:
    wx = importlib.import_module("whisperx")
    device = "cpu"
    clip = wx.load_audio(audio)
    asr = wx.load_model(model, device, compute_type="int8", language=lang)
    result = asr.transcribe(clip, language=lang)
    align, meta = wx.load_align_model(language_code=lang, device=device)
    done = wx.align(result["segments"], align, meta, clip, device)
    return _clean([
        {"text": w.get("word"), "start": w.get("start"),
         "end": w.get("end"), "score": w.get("score")}
        for w in done["word_segments"]])


def with_faster_whisper(audio: str, lang: str, model: str) -> list[dict]:
    fw = importlib.import_module("faster_whisper")
    asr = fw.WhisperModel(model, device="cpu", compute_type="int8")
    segments, _ = asr.transcribe(audio, language=lang,
                                 word_timestamps=True)
    return _clean([
        {"text": w.word, "start": w.start, "end": w.end,
         "score": w.probability}
        for s in segments for w in (s.words or [])])


def transcribe(audio: str, lang: str, engine: str, model: str,
               runners=None) -> dict:
    """WhisperX first; faster-whisper if it is missing or fails. The
    reason is kept so a report can say which engine made the words."""
    run = runners or {"whisperx": with_whisperx,
                      "faster-whisper": with_faster_whisper}
    order = ["whisperx", "faster-whisper"] if engine == "auto" else [engine]
    reason = None
    for name in order:
        try:
            words = run[name](audio, lang, model)
        except Exception as e:  # engine missing, no model, bad audio
            reason = f"{name}: {type(e).__name__}: {e}"[:300]
            continue
        out = {"engine": name, "words": words}
        if reason:
            out["fallbackReason"] = reason
        return out
    raise RuntimeError(f"no engine could transcribe the clip ({reason})")
