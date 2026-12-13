"""Run the marketing mix model: JSON in on stdin, JSON out on stdout.

Usage: python mmm_job.py [--seed N] [--fast] < input.json
"""
import argparse
import json
import sys

import numpy as np

import diagnostics
import fit
import prep
import realloc
import summary

VERSION = 1
METHOD = [
    "Bayesian mix model: geometric adstock over 8 days,",
    "logistic saturation, one baseline.",
    "Ranges are 90 per cent intervals.",
    "It reads spend and revenue history: it shows association,",
    "not cause, and is not a lift test.",
]


def run(payload: dict, seed: int = 1, fast: bool = False) -> dict:
    table = prep.wide_table(payload)
    channels = prep.channels_of(table)
    if not channels:
        raise prep.InputError("no channel has any spend")
    kw = {"draws": 250, "tune": 400, "chains": 2} if fast else {}
    mmm = fit.fit_model(table, channels, seed, **kw)
    post = fit.posterior_arrays(mmm)
    return assemble(payload, table, channels, mmm, post)


def assemble(payload, table, channels, mmm, post) -> dict:
    days = len(table)
    total = float(table["revenue"].sum())
    checks = diagnostics.fit_checks(mmm)
    cv = {c: float(table[c].std() / table[c].mean()) for c in channels}
    daily_now = np.array([table[c].mean() for c in channels])
    return {
        "version": VERSION,
        "currency": payload.get("currency", "AED"),
        "days": days, "weeks": round(days / 7, 1),
        "revenue": total,
        "trust": diagnostics.verdict(days / 7, checks, cv),
        "fit": checks,
        "baseline": summary.baseline_row(post, total),
        "channels": summary.channel_rows(post, table, channels, total),
        "reallocation": realloc.plan(post, channels, daily_now, 30),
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
