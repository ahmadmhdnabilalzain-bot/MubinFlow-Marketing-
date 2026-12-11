"""Contributions and return on spend, each with a 90 per cent interval."""
import numpy as np

LO, HI = 5, 95


def band(x) -> dict:
    x = np.asarray(x, dtype=float)
    return {"mean": float(x.mean()), "lo": float(np.percentile(x, LO)),
            "hi": float(np.percentile(x, HI))}


def media_contrib(post: dict) -> np.ndarray:
    """Revenue per draw, day and channel, in original units."""
    return post["contrib"] * post["t_scale"]


def channel_rows(post, table, channels, revenue_total) -> list[dict]:
    contrib = media_contrib(post).sum(axis=1)  # draw x channel
    rows = []
    for i, name in enumerate(channels):
        spend = float(table[name].sum())
        roas = contrib[:, i] / spend if spend > 0 else contrib[:, i] * 0
        rows.append({
            "channel": name,
            "spend": spend,
            "contribution": band(contrib[:, i]),
            "roas": band(roas),
            "shareOfRevenue": band(contrib[:, i] / revenue_total),
            "adstockAlpha": band(post["alpha"][:, i]),
        })
    return rows


def baseline_row(post, revenue_total: float) -> dict:
    media = media_contrib(post).sum(axis=(1, 2))
    return {"contribution": band(revenue_total - media)}
