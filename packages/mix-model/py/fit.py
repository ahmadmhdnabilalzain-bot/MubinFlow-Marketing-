"""Fit the model: geometric adstock, logistic saturation, one baseline."""
import pandas as pd
from pymc_marketing.mmm import MMM, GeometricAdstock, LogisticSaturation

L_MAX = 8


def fit_model(table: pd.DataFrame, channels: list[str], seed: int,
              draws: int = 500, tune: int = 800, chains: int = 4) -> MMM:
    mmm = MMM(date_column="date", channel_columns=channels,
              adstock=GeometricAdstock(l_max=L_MAX),
              saturation=LogisticSaturation())
    mmm.fit(table[["date", *channels]], table["revenue"].rename("y"),
            draws=draws, tune=tune, chains=chains, random_seed=seed,
            target_accept=0.9, progressbar=False)
    return mmm


def posterior_arrays(mmm: MMM) -> dict:
    """Posterior draws as plain arrays, draws pooled over chains."""
    post = mmm.idata.posterior.to_dataset()
    const = mmm.idata.constant_data.to_dataset()
    flat = post.stack(s=("chain", "draw"))
    return {
        "beta": flat["saturation_beta"].transpose("s", "channel").values,
        "lam": flat["saturation_lam"].transpose("s", "channel").values,
        "alpha": flat["adstock_alpha"].transpose("s", "channel").values,
        "contrib": flat["channel_contribution"]
        .transpose("s", "date", "channel").values,
        "t_scale": float(const["target_scale"]),
        "c_scale": const["channel_scale"].values,
    }
