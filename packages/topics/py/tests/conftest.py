import json
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve()
sys.path.insert(0, str(HERE.parents[1]))
FIX = HERE.parents[2] / "tests" / "fixtures"


def load(name: str) -> dict:
    return json.loads((FIX / name).read_text(encoding="utf8"))


def dupes() -> dict:
    d = load("dupes.json")
    for p in d["pages"]:
        p["text"] = " ".join(p.pop("lines"))
    return d
