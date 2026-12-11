"""Known-value tests on synthetic customers (no network)."""
import pytest

import clv_job
import prep
import synth


@pytest.fixture(scope="module")
def run():
    df, cut = synth.make()
    seen = df[df["date"] <= cut]
    future = df[df["date"] > cut]
    out = clv_job.run(synth.payload(seen, 91), seed=1, fast=True)
    return out, seen, future


def test_expected_purchases_match_the_held_back_weeks(run):
    out, seen, future = run
    # Only customers the model knows about count.
    known = future[future["customerId"].isin(seen["customerId"])]
    actual = len(known)
    got = out["totals"]["expectedPurchases"]
    # The interval is for the expected count; real orders add chance
    # noise of about sqrt(count), so allow two of those beyond it.
    noise = 2 * actual ** 0.5
    assert abs(got["mean"] - actual) / actual < 0.12
    assert got["lo"] - noise < actual < got["hi"] + noise


def test_order_value_is_close_to_the_true_mean(run):
    out, _, _ = run
    aov = out["orderValue"]
    assert abs(aov["mean"] - synth.MEAN_VALUE) / synth.MEAN_VALUE < 0.08
    assert aov["lo"] < aov["mean"] < aov["hi"]


def test_clv_is_orders_times_value_in_scale(run):
    out, _, _ = run
    t = out["totals"]
    per = t["clv"]["mean"] / out["history"]["customers"]
    assert per == pytest.approx(t["clvPerCustomer"]["mean"], rel=1e-6)
    assert t["clv"]["lo"] < t["clv"]["mean"] < t["clv"]["hi"]
    assert t["clv"]["mean"] > 0


def test_good_data_is_usable_and_every_customer_has_a_row(run):
    out, seen, _ = run
    assert out["trust"]["level"] == "usable", out["trust"]
    assert len(out["customers"]) == seen["customerId"].nunique()
    assert sum(s["customers"] for s in out["segments"]) \
        == len(out["customers"])


def test_best_customers_are_worth_more_than_lapsed_ones(run):
    out, _, _ = run
    by = {s["segment"]: s["meanClv"] for s in out["segments"]}
    assert by["Best customers"] > 3 * by["Lapsed"]


def test_probability_alive_falls_with_time_since_last_order(run):
    out, _, _ = run
    rows = [r for r in out["customers"] if r["frequency"] >= 3]
    assert all(0 <= r["probabilityAlive"] <= 1 for r in rows)
    fresh = [r["probabilityAlive"] for r in rows
             if r["daysSinceLast"] < 30]
    stale = [r["probabilityAlive"] for r in rows
             if r["daysSinceLast"] > 150]
    assert fresh and stale
    assert sum(fresh) / len(fresh) > sum(stale) / len(stale) + 0.3


def test_short_history_is_called_not_trustworthy():
    df, cut = synth.make(customers=300, train_weeks=12, extra_weeks=1)
    seen = df[df["date"] <= cut]
    out = clv_job.run(synth.payload(seen, 28), seed=1, fast=True)
    assert out["trust"]["level"] == "do_not_trust"
    assert any("weeks of history" in r for r in out["trust"]["reasons"])


def test_horizon_past_the_history_is_flagged():
    df, cut = synth.make(customers=300, train_weeks=30, extra_weeks=1)
    seen = df[df["date"] <= cut]
    out = clv_job.run(synth.payload(seen, 400), seed=1, fast=True)
    assert any("longer than" in r for r in out["trust"]["reasons"])


def test_too_little_is_refused():
    df, cut = synth.make(customers=10, train_weeks=20, extra_weeks=1)
    with pytest.raises(prep.InputError):
        clv_job.run(synth.payload(df[df["date"] <= cut]), fast=True)
    one_each = synth.payload(df.drop_duplicates("customerId"))
    with pytest.raises(prep.InputError):
        clv_job.run(one_each, fast=True)


def test_refunds_are_left_out_and_counted():
    df, cut = synth.make(customers=200, train_weeks=40, extra_weeks=1)
    p = synth.payload(df[df["date"] <= cut])
    p["transactions"][0]["amount"] = -5.0
    out = clv_job.run(p, seed=1, fast=True)
    assert out["history"]["ignoredRows"] == 1
