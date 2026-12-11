"""Word error rate per language and engine, written to a results file.

  accuracy.py                   score the recorded answers in fixtures
  accuracy.py --live DIR        run both engines on DIR/<id>.wav first
                                (needs the pinned packages and models)
"""
import argparse
import json
import pathlib

import engines
from wer import wer

HERE = pathlib.Path(__file__).resolve().parent
FIXTURES = HERE.parent / "accuracy" / "fixtures.json"
RESULTS = HERE.parent / "accuracy" / "results.json"


def score(data: dict) -> dict:
    rows = []
    for clip in data["clips"]:
        for name, said in clip["recorded"].items():
            r = wer(clip["reference"], said["hypothesis"], clip["language"])
            rows.append({"clip": clip["id"], "language": clip["language"],
                         "engine": name, "words": r["words"],
                         "errors": r["errors"], "rate": r["rate"]})
    return {"version": 1, "source": data["source"], "rows": rows}


def live(data: dict, folder: pathlib.Path, model: str) -> dict:
    for clip in data["clips"]:
        path = str(folder / f"{clip['id']}.wav")
        clip["recorded"] = {}
        for name in ("whisperx", "faster-whisper"):
            got = engines.transcribe(path, clip["language"], name, model)
            text = " ".join(w["text"] for w in got["words"])
            clip["recorded"][got["engine"]] = {"hypothesis": text}
    data["source"] = f"live run, model {model}"
    return data


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--live")
    p.add_argument("--model", default="small")
    a = p.parse_args()
    data = json.loads(FIXTURES.read_text(encoding="utf-8"))
    if a.live:
        data = live(data, pathlib.Path(a.live), a.model)
    RESULTS.write_text(json.dumps(score(data), ensure_ascii=False,
                                  indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
