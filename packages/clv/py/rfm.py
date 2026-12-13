"""RFM segments (recency, frequency, monetary), our own scoring.

Each customer gets a score of 1 to 4 on how recently they bought, how
many orders they have placed and how much an order is worth, by their
place among all customers. Ties share a score, so a shop where most
customers ordered once does not split them at random.
"""
import pandas as pd

SEGMENTS = ("Best customers", "Loyal", "Big spenders", "Slipping",
            "Lapsed", "Recent and light")


def _score(values: pd.Series, high_is_good: bool = True) -> pd.Series:
    pct = values.rank(method="average", pct=True)
    if not high_is_good:
        pct = 1 - pct + 1 / len(values)
    return 1 + (pct > 0.25).astype(int) + (pct > 0.5).astype(int) \
        + (pct > 0.75).astype(int)


def _name(r: int, f: int, m: int) -> str:
    if r >= 3:
        if f >= 3 and m >= 3:
            return "Best customers"
        if f >= 3:
            return "Loyal"
        return "Big spenders" if m >= 3 else "Recent and light"
    return "Slipping" if f >= 3 or m >= 3 else "Lapsed"


def segments(df: pd.DataFrame, end) -> pd.DataFrame:
    """One row per customer: customer_id, segment."""
    days = df.assign(day=df["date"].dt.normalize())
    per = days.groupby("customer_id").agg(
        last=("day", "max"), orders=("day", "nunique"),
        value=("amount", "sum"))
    per["value"] = per["value"] / days.groupby("customer_id")["day"] \
        .count()
    r = _score((end.normalize() - per["last"]).dt.days, False)
    f, m = _score(per["orders"]), _score(per["value"])
    per["segment"] = [_name(*t) for t in zip(r, f, m)]
    return per.reset_index()[["customer_id", "segment"]]


def roll_up(rows: list[dict], seg: pd.DataFrame) -> list[dict]:
    by_id = dict(zip(seg["customer_id"].astype(str), seg["segment"]))
    groups: dict[str, list[dict]] = {}
    for r in rows:
        r["segment"] = by_id.get(r["customerId"], "Unscored")
        groups.setdefault(r["segment"], []).append(r)
    total = len(rows)
    return sorted(({
        "segment": name, "customers": len(g),
        "share": len(g) / total,
        "meanClv": sum(r["clv"]["mean"] for r in g) / len(g),
        "meanProbabilityAlive":
            sum(r["probabilityAlive"] for r in g) / len(g),
    } for name, g in groups.items()), key=lambda s: -s["customers"])
