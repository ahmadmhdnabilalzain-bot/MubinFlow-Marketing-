"""Budget re-allocation from posterior draws, with its uncertainty.

Steady state: a channel that spends s a day settles at an adstocked
input of s (the geometric adstock is normalised), so its daily revenue is
t_scale * beta * tanh(lam * s / c_scale / 2), the logistic saturation.
"""
import numpy as np
from scipy.optimize import minimize

LOW_FACTOR, HIGH_FACTOR = 0.5, 2.0
MIN_PROB = 0.8
MAX_DRAWS = 300


def _daily(post, idx, spend):
    x = spend / post["c_scale"]
    sat = np.tanh(post["lam"][idx] * x / 2.0)
    return post["t_scale"] * post["beta"][idx] * sat  # draw x channel


def thin(post) -> np.ndarray:
    n = post["beta"].shape[0]
    return np.linspace(0, n - 1, min(n, MAX_DRAWS)).astype(int)


def marginal_roas(post, idx, spend, eps=1e-3):
    up = _daily(post, idx, spend * (1 + eps))
    dn = _daily(post, idx, spend * (1 - eps))
    return (up - dn) / (2 * eps * np.maximum(spend, 1e-9))


def optimise(post, idx, current: np.ndarray) -> np.ndarray:
    total = float(current.sum())
    lo, hi = LOW_FACTOR * current, HIGH_FACTOR * current

    def neg(s):
        return -_daily(post, idx, s).sum(axis=1).mean()

    res = minimize(neg, current, method="SLSQP",
                   bounds=list(zip(lo, hi)),
                   constraints=[{"type": "eq",
                                 "fun": lambda s: s.sum() - total}])
    s = np.clip(res.x, lo, hi)
    return s * (total / s.sum()) if s.sum() > 0 else current


def plan(post, channels, daily_now: np.ndarray, days: int) -> dict:
    idx = thin(post)
    best = optimise(post, idx, daily_now)
    gain = (_daily(post, idx, best).sum(axis=1)
            - _daily(post, idx, daily_now).sum(axis=1)) * days
    prob = float((gain > 0).mean())
    act = "shift" if prob >= MIN_PROB and gain.mean() > 0 else "hold"
    return {
        "action": act, "days": days,
        "boundsNote": ["Each channel moves between half and double",
                       "its current daily spend; the total is fixed."],
        "carryOverNote": ["Steady-state view: it ignores the weeks it",
                          "takes for a new split to settle."],
        "current": dict(zip(channels, map(float, daily_now))),
        "suggested": dict(zip(channels, map(float, best))),
        "expectedGain": _band(gain), "probabilityOfGain": prob,
        "marginalRoas": _marginal(post, idx, channels, daily_now),
    }


def _band(x):
    return {"mean": float(x.mean()), "lo": float(np.percentile(x, 5)),
            "hi": float(np.percentile(x, 95))}


def _marginal(post, idx, channels, daily_now):
    m = marginal_roas(post, idx, daily_now)
    return {c: _band(m[:, i]) for i, c in enumerate(channels)}
