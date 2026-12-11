"""Turn the job's JSON input into one wide daily table.

Input shape (the TypeScript wrapper builds it):
  {"spend": [{"date","network","spend"}], "revenue": [{"date","revenue"}],
   "currency": "AED"}
Spend rows may repeat for a channel and day (one per campaign): they are
summed. A day with no spend row for a channel counts as zero spend.
"""
import pandas as pd

MIN_DAYS = 56


class InputError(ValueError):
    pass


def wide_table(payload: dict) -> pd.DataFrame:
    spend = pd.DataFrame(payload.get("spend", []))
    rev = pd.DataFrame(payload.get("revenue", []))
    if spend.empty or rev.empty:
        raise InputError("needs both spend rows and revenue rows")
    if "network" in spend:
        spend = spend.rename(columns={"network": "channel"})
    spend["date"] = pd.to_datetime(spend["date"])
    rev["date"] = pd.to_datetime(rev["date"])
    wide = spend.pivot_table(index="date", columns="channel",
                             values="spend", aggfunc="sum").fillna(0.0)
    revenue = rev.groupby("date")["revenue"].sum()
    days = pd.date_range(revenue.index.min(), revenue.index.max())
    table = wide.reindex(days, fill_value=0.0).fillna(0.0)
    table["revenue"] = revenue.reindex(days)
    return _fill_gaps(table.rename_axis("date").reset_index())


def _fill_gaps(table: pd.DataFrame) -> pd.DataFrame:
    missing = int(table["revenue"].isna().sum())
    if missing > 0.1 * len(table):
        raise InputError("more than a tenth of the days have no revenue")
    table["revenue"] = table["revenue"].interpolate().bfill().ffill()
    if len(table) < MIN_DAYS:
        raise InputError("needs at least 8 weeks of daily rows")
    return table


def channels_of(table: pd.DataFrame) -> list[str]:
    cols = [c for c in table.columns if c not in ("date", "revenue")]
    return [c for c in cols if table[c].sum() > 0]
