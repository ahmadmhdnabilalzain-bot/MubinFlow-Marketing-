"""Offline: the hashing embedder stands in for the model weights."""
import pytest
from conftest import dupes, load
from cluster import Refused
import topics_job as job


def groups(res: dict) -> list[list[int]]:
    return sorted(t["items"] for t in res["topics"])


def test_english_keywords_split_into_three_themes():
    res = job.run_cluster(load("keywords-en.json"), "hash")
    assert groups(res) == [list(range(0, 8)), list(range(8, 16)),
                           list(range(16, 24))]
    assert res["trust"]["verdict"] == "caution"
    assert res["outliers"] == []


def test_arabic_keywords_keep_arabic_terms():
    res = job.run_cluster(load("keywords-ar.json"), "hash")
    assert groups(res) == [list(range(0, 8)), list(range(8, 16))]
    assert all("ا" in t["label"] or "ف" in t["label"] or "ش" in t["label"]
               for t in res["topics"])


def test_topical_map_names_a_pillar_per_group():
    res = job.run_cluster(load("keywords-en.json"), "hash")
    ids = sorted(i for p in res["map"] for i in p["topics"])
    assert ids == sorted(t["id"] for t in res["topics"])


def test_too_few_items_are_refused():
    req = {"task": "cluster", "items": [{"text": "a b"}] * 5}
    with pytest.raises(Refused):
        job.run_cluster(req, "hash")


def test_monthly_comments_flag_new_topics():
    res = job.run_comments(load("comments-en.json"), "hash")
    assert [m["month"] for m in res["months"]] == [
        "2026-01", "2026-02", "2026-03"]
    feb = {x["topic"]: x for x in res["months"][1]["topics"]}
    assert sum(1 for x in feb.values() if x["new"]) == 1
    assert res["months"][0]["total"] == 6


def test_near_duplicate_pages_and_cannibalised_keywords():
    res = job.run_dupes(dupes())
    assert res["near_duplicates"][0]["urls"] == [
        "/whitening", "/whitening-dubai"]
    assert len(res["near_duplicates"]) == 1
    can = res["cannibalised"]
    assert len(can) == 1
    assert can[0]["pages"][0] == {"url": "/whitening", "best_position": 4}


def test_one_page_is_refused():
    with pytest.raises(Refused):
        job.run_dupes({"pages": [{"url": "/a", "text": "x"}]})
