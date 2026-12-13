"""Turn the job's JSON input into a customer table (recency, frequency).

Input shape (the TypeScript wrapper builds it):
  {"transactions": [{"customerId","date","amount"}], "currency": "AED",
   "horizonDays": 365}
Time is counted in days. Orders by one customer on the same day count
as one purchase (their amounts are summed). Rows with an amount of zero
or less (refunds, free items) are left out and counted.
"""
import pandas as pd
from pymc_marketing import clv

MIN_CUSTOMERS = 20
MIN_WEEKS = 5
MIN_HORIZON, MAX_HORIZON = 28, 730
COLS = ("customer_id", "date", "amount")


class InputError(ValueError):
    pass


def frame(payload: dict) -> tuple[pd.DataFrame, int]:
    rows = payload.get("transactions", [])
    if not rows:
        raise InputError("needs transaction rows")
    df = pd.DataFrame(rows).rename(columns={"customerId": "customer_id"})
    if not set(COLS) <= set(df.columns):
        raise InputError("each row needs customerId, date and amount")
    df["date"] = pd.to_datetime(df["date"])
    kept = df[df["amount"] > 0].copy()
    if kept.empty:
        raise InputError("no transaction has an amount above zero")
    return kept, len(df) - len(kept)


def horizon_days(payload: dict) -> int:
    days = int(payload.get("horizonDays", 365))
    if not MIN_HORIZON <= days <= MAX_HORIZON:
        raise InputError(
            f"horizonDays must be {MIN_HORIZON} to {MAX_HORIZON}")
    return days


def summary(df: pd.DataFrame) -> tuple[pd.DataFrame, dict]:
    end = df["date"].max()
    weeks = (end - df["date"].min()).days / 7
    table = clv.rfm_summary(
        df, "customer_id", "date", "amount",
        observation_period_end=end, time_unit="D")
    repeat = int((table["frequency"] > 0).sum())
    info = {"customers": len(table), "repeatCustomers": repeat,
            "weeks": round(weeks, 1), "end": end}
    _refuse_if_thin(info)
    return table, info


def _refuse_if_thin(info: dict) -> None:
    if info["customers"] < MIN_CUSTOMERS:
        raise InputError(f"needs at least {MIN_CUSTOMERS} customers")
    if info["repeatCustomers"] == 0:
        raise InputError("no customer has bought twice, so there is "
                         "no repeat behaviour to model")
    if info["weeks"] < MIN_WEEKS:
        raise InputError(f"needs at least {MIN_WEEKS} weeks of history")
