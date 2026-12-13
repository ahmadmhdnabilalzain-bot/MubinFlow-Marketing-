"""Fit BG/NBD (purchases and drop-out) and Gamma-Gamma (order value)."""
from pymc_marketing import clv

FAST = {"draws": 250, "tune": 400, "chains": 2}
FULL = {"draws": 1000, "tune": 1000, "chains": 4}


def _sampler(fast: bool) -> dict:
    return {**(FAST if fast else FULL), "progressbar": False}


def fit_purchases(table, seed: int, fast: bool):
    model = clv.BetaGeoModel(sampler_config=_sampler(fast))
    model.fit(table, random_seed=seed)
    return model


def fit_value(table, seed: int, fast: bool):
    repeat = table[table["frequency"] > 0]
    model = clv.GammaGammaModel(sampler_config=_sampler(fast))
    model.fit(repeat, random_seed=seed)
    return model
