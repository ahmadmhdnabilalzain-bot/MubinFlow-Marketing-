"""Fit checks and the plain-words trust verdict."""
import numpy as np
import arviz as az

MIN_WEEKS = 26


def fit_checks(mmm) -> dict:
    names = ["adstock_alpha", "saturation_lam", "saturation_beta"]
    rhat = az.rhat(mmm.idata, var_names=names)
    worst = max(float(np.nanmax(rhat[v].values)) for v in names)
    div = 0
    stats = getattr(mmm.idata, "sample_stats", None)
    if stats is not None and "diverging" in stats:
        div = int(stats["diverging"].values.sum())
    return {"rhatMax": round(worst, 3), "divergences": div}


def verdict(weeks: float, checks: dict, spend_cv: dict) -> dict:
    reasons = []
    if weeks < MIN_WEEKS:
        reasons.append(
            f"Only {weeks:.0f} weeks of data; under {MIN_WEEKS} weeks is "
            "too short to separate channel effects from seasons and noise."
        )
    if checks["rhatMax"] > 1.05:
        reasons.append("The sampler had not settled (rhat above 1.05).")
    if checks["divergences"] > 0:
        reasons.append(f"{checks['divergences']} divergent samples.")
    flat = [c for c, v in spend_cv.items() if v < 0.15]
    if flat:
        reasons.append("Spend barely varied for " + ", ".join(flat)
                       + ", so its effect cannot be told apart.")
    if reasons:
        return {"level": "do_not_trust", "reasons": reasons}
    return {"level": "usable", "reasons": [
        "Enough weeks, the sampler settled and spend varied."]}
