import json
import pathlib

import pytest

import accuracy
import captions_job
import engines
from norm import words_of
from wer import wer


def test_arabic_marks_and_forms_do_not_count():
    a = words_of("أَوَّلُ خَمْسِينَ ضَيْفًا، حَلْوَى.", "ar")
    b = words_of("اول خمسين ضيفا حلوي", "ar")
    assert a == b


def test_wer_counts_each_kind_of_error():
    r = wer("one two three four", "one three four five", "en")
    assert (r["words"], r["errors"], r["rate"]) == (4, 2, 0.5)


def test_wer_refuses_an_empty_reference():
    with pytest.raises(ValueError):
        wer("...", "word", "en")


def _fake(words):
    return lambda audio, lang, model: words


def _boom(audio, lang, model):
    raise ImportError("no module named whisperx")


def test_fallback_runs_when_whisperx_fails():
    got = engines.transcribe(
        "a.wav", "en", "auto", "tiny",
        runners={"whisperx": _boom,
                 "faster-whisper": _fake([{"text": "hi", "start": 0,
                                           "end": 1}])})
    assert got["engine"] == "faster-whisper"
    assert "whisperx" in got["fallbackReason"]


def test_a_named_engine_does_not_fall_back():
    with pytest.raises(RuntimeError):
        engines.transcribe("a.wav", "en", "whisperx", "tiny",
                           runners={"whisperx": _boom,
                                    "faster-whisper": _fake([])})


def test_clean_orders_words_and_fixes_bad_ends():
    out = engines._clean([
        {"text": " b ", "start": 2.0, "end": 1.5, "score": 1.4},
        {"text": "a", "start": 0.5, "end": 1.0},
        {"text": " ", "start": 3.0, "end": 4.0},
        {"text": "x", "start": None, "end": None}])
    assert [w["text"] for w in out] == ["a", "b"]
    assert out[1]["end"] == 2.0 and out[1]["score"] == 1.0


def test_job_wer_exit_codes(capsys):
    args = ["wer", "--lang", "en", "--ref", "a b", "--hyp", "a c"]
    assert captions_job.main(args) == 0
    assert json.loads(capsys.readouterr().out)["errors"] == 1
    args = ["wer", "--lang", "en", "--ref", "!!", "--hyp", "a"]
    assert captions_job.main(args) == 2


def test_recorded_accuracy_matches_the_saved_results():
    here = pathlib.Path(accuracy.__file__).resolve().parent.parent
    data = json.loads((here / "accuracy/fixtures.json").read_text("utf8"))
    saved = json.loads((here / "accuracy/results.json").read_text("utf8"))
    assert accuracy.score(data) == saved
    assert {r["language"] for r in saved["rows"]} == {"ar", "en"}
    assert {r["engine"] for r in saved["rows"]} == {
        "whisperx", "faster-whisper"}
