"""Intervals and per-customer numbers from the two fitted models.

Every interval is the 5th to 95th percentile of the posterior (90 per
cent). Totals are summed per posterior draw, then summarised, so the
range of a total is not the sum of the ranges of its parts.
"""
import numpy as np


def band(draws) -> dict:
    a = np.asarray(draws, dtype=float).ravel()
    lo, hi = np.percentile(a, [5, 95])
    return {"mean": float(a.mean()), "lo": float(lo), "hi": float(hi)}


def _per_draw_total(arr) -> np.ndarray:
    return arr.sum("customer_id").values.ravel()


def _per_customer(arr, ids) -> list[dict]:
    flat = arr.stack(s=("chain", "draw")).transpose("customer_id", "s")
    vals = flat.values
    lo, hi = np.percentile(vals, [5, 95], axis=1)
    mean = vals.mean(axis=1)
    return [{"mean": float(mean[i]), "lo": float(lo[i]),
             "hi": float(hi[i])} for i in range(len(ids))]


def purchases(model, table, days: int):
    return model.expected_purchases(table, future_t=days)


def alive(model, table):
    return model.expected_probability_alive(table)


def order_value(gg_model, table) -> dict:
    """Mean order value of the repeat buyers, each pulled towards the
    group by the model. The range covers model uncertainty only, not
    how far a new customer may sit from this group."""
    repeat = table[table["frequency"] > 0]
    spend = gg_model.expected_customer_spend(repeat)
    return band(spend.mean("customer_id").values)


def value_defined(gg_model) -> bool:
    """The Gamma-Gamma average only exists when q is above 1; a new
    customer's expected order value divides by q - 1."""
    q = gg_model.idata.posterior["q"].values.ravel()
    return bool((q > 1.05).mean() >= 0.9)


def lifetime_value(gg_model, bg_model, table, days: int):
    return gg_model.expected_customer_lifetime_value(
        bg_model, table, future_t=days, time_unit="D")


def totals(ep, pa, value) -> dict:
    return {"expectedPurchases": band(_per_draw_total(ep)),
            "meanProbabilityAlive": band(pa.mean("customer_id").values),
            "clv": band(_per_draw_total(value)),
            "clvPerCustomer": band(value.mean("customer_id").values)}


def customer_rows(table, ep, pa, value) -> list[dict]:
    ids = list(table["customer_id"])
    e, a, v = (_per_customer(x, ids) for x in (ep, pa, value))
    since = (table["T"] - table["recency"]).astype(int).tolist()
    return [{"customerId": str(c), "frequency": int(f),
             "daysSinceLast": since[i],
             "probabilityAlive": a[i]["mean"],
             "expectedPurchases": e[i]["mean"], "clv": v[i]}
            for i, (c, f) in enumerate(zip(ids, table["frequency"]))]
