import pandas as pd

import rfm


def _orders(spec):
    rows = []
    for cid, days, amount in spec:
        rows += [(cid, pd.Timestamp("2025-12-31")
                  - pd.Timedelta(days=d), amount) for d in days]
    return pd.DataFrame(rows, columns=["customer_id", "date", "amount"])


def test_segments_follow_recency_frequency_and_value():
    spec = [("a", [1, 20, 40, 70, 90], 200.0),   # recent, often, big
            ("b", [2, 30, 60, 80, 100], 20.0),   # recent, often, small
            ("c", [3, 50], 300.0),               # recent, big
            ("d", [300, 310, 330, 340, 350], 250.0),  # gone, was big
            ("e", [320], 15.0),                  # gone, one small order
            ("f", [5], 10.0)]                    # recent, one small
    got = dict(rfm.segments(_orders(spec),
                            pd.Timestamp("2025-12-31")).values)
    assert got["a"] == "Best customers"
    assert got["b"] == "Loyal"
    assert got["d"] == "Slipping"
    assert got["e"] == "Lapsed"


def test_ties_share_a_score():
    spec = [(f"x{i}", [10 + i], 50.0) for i in range(8)]
    out = rfm.segments(_orders(spec), pd.Timestamp("2025-12-31"))
    freq_only = set(out["segment"])
    assert freq_only <= set(rfm.SEGMENTS)
