"""Customer lifetime value: JSON in on stdin, JSON out on stdout.

Usage: python clv_job.py [--seed N] [--fast] < input.json
"""
import argparse
import json
import sys

import diagnostics
import fit
import forecast
import prep
import rfm

VERSION = 1
METHOD = [
    "BG/NBD model of how often each customer buys and when they drop",
    "out, with a Gamma-Gamma model of order value, fitted with",
    "pymc-marketing. Time is counted in days. Ranges are 90 per cent",
    "intervals. Value is revenue, not profit, and is not discounted.",
    "It reads past orders: it does not know about price changes,",
    "campaigns or seasons that were not in the history.",
]


def run(payload: dict, seed: int = 1, fast: bool = False) -> dict:
    days = prep.horizon_days(payload)
    df, ignored = prep.frame(payload)
    table, info = prep.summary(df)
    weeks = round(days / 7, 1)
    bg = fit.fit_purchases(table, seed, fast)
    gg = fit.fit_value(table, seed, fast)
    ep = forecast.purchases(bg, table, days)
    pa = forecast.alive(bg, table)
    value = forecast.lifetime_value(gg, bg, table, days)
    return assemble(payload, df, table, info, (bg, gg, ep, pa, value),
                    days, weeks, ignored)


def assemble(payload, df, table, info, fitted, days, weeks, ignored):
    bg, gg, ep, pa, value = fitted
    checks = diagnostics.fit_checks(bg, gg)
    aov_ok = forecast.value_defined(gg)
    rows = forecast.customer_rows(table, ep, pa, value)
    seg = rfm.segments(df, info["end"])
    return {
        "version": VERSION,
        "currency": payload.get("currency", "AED"),
        "horizonDays": days, "horizonWeeks": weeks,
        "history": {"customers": info["customers"],
                    "repeatCustomers": info["repeatCustomers"],
                    "weeks": info["weeks"],
                    "revenue": float(df["amount"].sum()),
                    "ignoredRows": ignored},
        "trust": diagnostics.verdict(
            info, weeks, checks, diagnostics.spend_link(table),
            aov_ok),
        "fit": checks,
        "orderValue": forecast.order_value(gg, table),
        "totals": forecast.totals(ep, pa, value),
        "segments": rfm.roll_up(rows, seg),
        "customers": rows,
        "method": METHOD,
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--fast", action="store_true")
    args = ap.parse_args()
    try:
        out = run(json.load(sys.stdin), args.seed, args.fast)
    except prep.InputError as err:
        print(json.dumps({"error": str(err)}))
        return 2
    print(json.dumps(out))
    return 0


if __name__ == "__main__":
    sys.exit(main())
