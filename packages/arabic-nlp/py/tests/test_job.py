import json
import os
import subprocess
import sys

import analyse
import backends
import tokenise
from conftest import FIXTURE, comments

HERE = os.path.dirname(__file__)


def run_all():
    rows = [{"id": c["id"], "text": c["text"]} for c in comments()]
    return analyse.run(rows, backends.RecordedBackend(FIXTURE))


def test_tokeniser_splits_words_and_marks():
    got = tokenise.tokens("الخدمة حلوة!")
    assert got == ["الخدمة", "حلوة", "!"]
    assert tokenise.words("الخدمة حلوة!") == ["الخدمة", "حلوة"]


def test_routing_matches_labels_except_the_hard_cases():
    out = run_all()["results"]
    want = {c["id"]: c["expected"]["route"] for c in comments()}
    wrong = sorted(r["id"] for r in out
                   if r["dialect"]["route"] != want[r["id"]])
    assert wrong == ["c22", "c24"]


def test_gulf_comments_are_found():
    out = run_all()["results"]
    gulf = [r for r in out if r["id"] in
            {f"c{i:02d}" for i in range(1, 10)}]
    assert all(r["dialect"]["route"] == "gulf" for r in gulf)


def test_sentiment_label_and_confidence():
    out = {r["id"]: r for r in run_all()["results"]}
    assert out["c01"]["sentiment"]["label"] == "positive"
    assert out["c02"]["sentiment"]["label"] == "negative"
    assert out["c01"]["sentiment"]["reliable"] is True
    assert out["c21"]["sentiment"]["reliable"] is True


def test_short_comment_is_flagged_weak():
    out = {r["id"]: r for r in run_all()["results"]}
    assert out["c22"]["sentiment"]["reliable"] is False
    assert any("fewer than three" in n for n in out["c22"]["notes"])


def test_limits_say_uae_cannot_be_told_apart():
    assert "UAE" in " ".join(run_all()["limits"])


def test_cli_runs_offline():
    rows = [{"id": "a", "text": comments()[0]["text"]}]
    p = subprocess.run(
        [sys.executable, "job.py", "--recorded", FIXTURE],
        input=json.dumps({"comments": rows}), capture_output=True,
        text=True, cwd=os.path.join(HERE, ".."), check=False)
    assert p.returncode == 0
    assert json.loads(p.stdout)["results"][0]["dialect"]["route"] == "gulf"


def test_cli_refuses_without_a_backend():
    p = subprocess.run(
        [sys.executable, "job.py"], input='{"comments": [{"id": "a",'
        ' "text": "x"}]}', capture_output=True, text=True,
        cwd=os.path.join(HERE, ".."), check=False)
    assert p.returncode == 2
