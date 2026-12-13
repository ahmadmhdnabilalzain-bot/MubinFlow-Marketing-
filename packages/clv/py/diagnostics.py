"""Fit checks and the plain-words trust verdict."""
import numpy as np
import arviz as az

MIN_WEEKS = 26
MIN_CUSTOMERS = 100
MIN_REPEAT = 30


def _worst_rhat(model) -> float:
    r = az.rhat(model.idata.posterior)
    return max(float(np.nanmax(r[v].values)) for v in r.data_vars)


def _divergences(model) -> int:
    stats = getattr(model.idata, "sample_stats", None)
    if stats is None or "diverging" not in stats:
        return 0
    return int(stats["diverging"].values.sum())


def fit_checks(bg, gg) -> dict:
    return {"rhatMax": round(max(_worst_rhat(bg), _worst_rhat(gg)), 3),
            "divergences": _divergences(bg) + _divergences(gg)}


def spend_link(table) -> float:
    """Correlation of order count and mean order value among repeat
    buyers. Gamma-Gamma assumes they are unrelated."""
    rep = table[table["frequency"] > 0]
    if len(rep) < 3 or rep["monetary_value"].std() == 0:
        return 0.0
    return float(np.corrcoef(rep["frequency"], rep["monetary_value"])[0, 1])


def verdict(info: dict, horizon_weeks: int, checks: dict,
            link: float, value_ok: bool) -> dict:
    reasons = _data_reasons(info, horizon_weeks) \
        + _fit_reasons(checks, link, value_ok)
    if reasons:
        return {"level": "do_not_trust", "reasons": reasons}
    return {"level": "usable", "reasons": [
        "Enough history and customers, and the fit settled."]}


def _data_reasons(info: dict, horizon_weeks: int) -> list[str]:
    out = []
    if info["weeks"] < MIN_WEEKS:
        out.append(f"Only {info['weeks']:.0f} weeks of history; under "
                   f"{MIN_WEEKS} weeks is too short to see how often "
                   "customers come back.")
    if info["customers"] < MIN_CUSTOMERS:
        out.append(f"Only {info['customers']} customers; under "
                   f"{MIN_CUSTOMERS} is too few to tell customers apart "
                   "from chance.")
    if info["repeatCustomers"] < MIN_REPEAT:
        out.append(f"Only {info['repeatCustomers']} customers bought "
                   f"more than once; under {MIN_REPEAT} leaves the "
                   "repeat rate and order value poorly pinned down.")
    if horizon_weeks > info["weeks"]:
        out.append(f"The forecast ({horizon_weeks} weeks) is longer than "
                   f"the history ({info['weeks']:.0f} weeks).")
    return out


def _fit_reasons(checks: dict, link: float, value_ok: bool) -> list[str]:
    out = []
    if checks["rhatMax"] > 1.05:
        out.append("The sampler had not settled (rhat above 1.05).")
    if checks["divergences"] > 0:
        out.append(f"{checks['divergences']} divergent samples.")
    if abs(link) > 0.3:
        out.append("Order value moves with order count "
                   f"(correlation {link:.2f}); the order-value model "
                   "assumes they are unrelated, so values may be off.")
    if not value_ok:
        out.append("Order values are too spread out for the "
                   "order-value model to give a stable average.")
    return out
