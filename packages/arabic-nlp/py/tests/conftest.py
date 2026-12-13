import json
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
FIXTURE = os.path.join(os.path.dirname(__file__), "..", "..", "tests",
                       "fixtures", "gulf-comments.json")


def comments():
    with open(FIXTURE, encoding="utf-8") as f:
        return json.load(f)["comments"]
