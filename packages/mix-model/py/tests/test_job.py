"""The job recovers known effects and says when it cannot be trusted."""
import pytest

import mmm_job
import prep
import synth


@pytest.fixture(scope="module")
def long_run():
    payload, truth, _ = synth.make(days=210, seed=7)
    return mmm_job.run(payload, seed=1, fast=True), truth


def _by(out):
    return {c["channel"]: c for c in out["channels"]}


def test_contribution_recovered_within_ten_per_cent(long_run):
    out, truth = long_run
    for name, row in _by(out).items():
        err = abs(row["contribution"]["mean"] - truth[name]) / truth[name]
        assert err < 0.10, (name, err)


def test_truth_sits_near_the_interval(long_run):
    out, truth = long_run
    for name, row in _by(out).items():
        c = row["contribution"]
        pad = 0.05 * truth[name]
        assert c["lo"] - pad <= truth[name] <= c["hi"] + pad, name


def test_roas_order_and_values(long_run):
    out, truth = long_run
    rows = _by(out)
    assert rows["meta"]["roas"]["mean"] > rows["google"]["roas"]["mean"]
    for name, row in rows.items():
        want = truth[name] / row["spend"]
        assert abs(row["roas"]["mean"] - want) / want < 0.10


def test_long_data_is_usable(long_run):
    out, _ = long_run
    assert out["weeks"] == 30.0
    assert out["trust"]["level"] == "usable"


def test_reallocation_keeps_total_and_bounds(long_run):
    out, _ = long_run
    plan = out["reallocation"]
    cur, new = plan["current"], plan["suggested"]
    assert sum(new.values()) == pytest.approx(sum(cur.values()))
    for k in cur:
        assert 0.5 * cur[k] - 1e-6 <= new[k] <= 2.0 * cur[k] + 1e-6


def test_reallocation_moves_toward_the_better_channel(long_run):
    out, _ = long_run
    plan = out["reallocation"]
    assert plan["action"] == "shift"
    assert plan["suggested"]["meta"] > plan["current"]["meta"]
    gain = plan["expectedGain"]
    assert gain["lo"] <= gain["mean"] <= gain["hi"]
    assert plan["probabilityOfGain"] > 0.8


def test_short_data_is_flagged():
    payload, _, _ = synth.make(days=98, seed=3)  # 14 weeks
    out = mmm_job.run(payload, seed=1, fast=True)
    assert out["trust"]["level"] == "do_not_trust"
    assert "too short" in " ".join(out["trust"]["reasons"])


def test_too_little_data_is_refused():
    payload, _, _ = synth.make(days=30)
    with pytest.raises(prep.InputError):
        mmm_job.run(payload, fast=True)


def test_needs_revenue():
    with pytest.raises(prep.InputError):
        prep.wide_table({"spend": [{"date": "2025-01-01",
                                    "network": "meta", "spend": 1}]})
