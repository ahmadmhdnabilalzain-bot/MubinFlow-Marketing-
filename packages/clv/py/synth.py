"""Synthetic customers with known true behaviour, for tests.

BG/NBD story, in weeks: each customer has a purchase rate drawn from a
Gamma(R, rate ALPHA); after every purchase they leave for good with a
probability drawn from Beta(A, B). Order values are Gamma-Gamma: a
customer's orders are Gamma(P, rate nu) with nu drawn from Gamma(Q,
rate V), so the population mean order is P * V / (Q - 1) = MEAN_VALUE,
unrelated to how often a customer buys.
"""
import numpy as np
import pandas as pd

R, ALPHA, A, B = 0.9, 8.0, 1.0, 4.0
P, Q, MEAN_VALUE = 6.0, 5.0, 120.0
V = MEAN_VALUE * (Q - 1) / P  # makes the population mean MEAN_VALUE
START = pd.Timestamp("2025-01-06")


def _customer(rng, cid, join_weeks, total_weeks, rate, drop, nu):
    t = rng.uniform(0, join_weeks)
    rows = []
    while t < total_weeks:
        rows.append((cid, START + pd.Timedelta(weeks=t)))
        if rng.random() < drop:
            break
        t += rng.exponential(1 / rate)
    return [(c, d, float(rng.gamma(P, 1 / nu))) for c, d in rows]


def make(customers=1200, train_weeks=52, extra_weeks=13, seed=5):
    """Return (all rows, the cut date). Rows after the cut are the
    future the model has not seen."""
    rng = np.random.default_rng(seed)
    total = train_weeks + extra_weeks
    rate = rng.gamma(R, 1 / ALPHA, customers)
    drop = rng.beta(A, B, customers)
    nu = rng.gamma(Q, 1 / V, customers)
    rows = []
    for i in range(customers):
        rows += _customer(rng, f"c{i:04d}", train_weeks / 2, total,
                          rate[i], drop[i], nu[i])
    cut = START + pd.Timedelta(weeks=train_weeks)
    return pd.DataFrame(rows, columns=["customerId", "date", "amount"]), cut


def payload(df: pd.DataFrame, horizon_days=91) -> dict:
    rows = [{"customerId": r.customerId,
             "date": str(r.date.date()), "amount": r.amount}
            for r in df.itertuples()]
    return {"transactions": rows, "currency": "AED",
            "horizonDays": horizon_days}
