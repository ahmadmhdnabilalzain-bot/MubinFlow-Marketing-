"""Synthetic data with known true effects, for tests."""
import numpy as np
import pandas as pd

L = 8
TRUE = {"meta": {"alpha": 0.5, "lam": 3.0, "beta": 4000.0},
        "google": {"alpha": 0.3, "lam": 2.0, "beta": 2500.0}}
BASE = 1000.0


def _adstock(x, a):
    w = a ** np.arange(L)
    w = w / w.sum()
    return np.convolve(x, w)[: len(x)]


def _sat(x, lam):
    return np.tanh(lam * x / 2.0)


def make(days=210, seed=7, noise=100.0):
    rng = np.random.default_rng(seed)
    dates = pd.date_range("2025-01-06", periods=days)
    spend = {"meta": rng.gamma(4, 25, days),
             "google": rng.gamma(4, 40, days)}
    y = np.full(days, BASE)
    truth = {}
    for c, p in TRUE.items():
        x = spend[c] / spend[c].max()
        part = p["beta"] * _sat(_adstock(x, p["alpha"]), p["lam"])
        truth[c] = float(part.sum())
        y = y + part
    y = y + rng.normal(0, noise, days)
    payload = {"currency": "AED",
               "spend": [{"date": str(d.date()), "network": c,
                          "spend": float(spend[c][i])}
                         for c in spend for i, d in enumerate(dates)],
               "revenue": [{"date": str(d.date()), "revenue": float(y[i])}
                           for i, d in enumerate(dates)]}
    return payload, truth, spend
