"""Monthly comment topics: one fit over all months, counts per month."""
from collections import Counter, defaultdict


def by_month(dates: list[str], labels, topic_ids: list[int]) -> list[dict]:
    months: dict[str, Counter] = defaultdict(Counter)
    for d, t in zip(dates, labels):
        months[d[:7]][int(t)] += 1
    out, prev, seen = [], Counter(), set()
    for m in sorted(months):
        c = months[m]
        total = sum(c.values())
        rows = []
        for tid in topic_ids:
            n = c.get(tid, 0)
            if n == 0 and tid not in prev:
                continue
            rows.append({"topic": tid, "count": n,
                         "share": round(n / total, 3),
                         "change": n - prev.get(tid, 0),
                         "new": n > 0 and tid not in seen})
        out.append({"month": m, "total": total, "topics": rows})
        seen |= {t for t, n in c.items() if n > 0}
        prev = c
    return out
