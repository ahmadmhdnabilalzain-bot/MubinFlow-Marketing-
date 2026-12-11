"""Near-duplicate pages and cannibalised keywords on MinHash."""
import re
from collections import defaultdict
from datasketch import MinHash, MinHashLSH

PERM = 128


def words(text: str) -> list[str]:
    return re.findall(r"\w+", text.lower())


def sign(tokens: set[str]) -> MinHash:
    m = MinHash(num_perm=PERM, seed=1)
    for t in sorted(tokens):
        m.update(t.encode("utf8"))
    return m


def shingles(text: str, n: int = 3) -> set[str]:
    w = words(text)
    if len(w) <= n:
        return {" ".join(w)} if w else set()
    return {" ".join(w[i:i + n]) for i in range(len(w) - n + 1)}


def groups(sigs: dict[str, MinHash], threshold: float) -> list[list[str]]:
    lsh = MinHashLSH(threshold=threshold, num_perm=PERM)
    for k, s in sigs.items():
        lsh.insert(k, s)
    parent = {k: k for k in sigs}

    def find(x: str) -> str:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for k, s in sigs.items():
        for o in lsh.query(s):
            if sigs[k].jaccard(sigs[o]) >= threshold:
                parent[find(o)] = find(k)
    out = defaultdict(list)
    for k in sigs:
        out[find(k)].append(k)
    return [sorted(v) for v in out.values() if len(v) > 1]


def near_duplicate_pages(pages: list[dict], threshold: float) -> list[dict]:
    sigs = {p["url"]: sign(shingles(p["text"])) for p in pages}
    out = []
    for g in groups(sigs, threshold):
        sims = [sigs[a].jaccard(sigs[b]) for i, a in enumerate(g)
                for b in g[i + 1:]]
        out.append({"urls": g, "similarity": round(min(sims), 3)})
    return sorted(out, key=lambda r: -len(r["urls"]))


def cannibalised(rows: list[dict], threshold: float) -> list[dict]:
    """Keyword variants sharing words are one group; two own pages
    ranking inside a group is cannibalisation."""
    kws = sorted({r["keyword"] for r in rows})
    sigs = {k: sign(set(words(k))) for k in kws if words(k)}
    found = groups(sigs, threshold)
    members = {k: g for g in found for k in g}
    for k in kws:
        members.setdefault(k, [k])
    out, done = [], set()
    for k in kws:
        g = tuple(members[k])
        if g in done:
            continue
        done.add(g)
        pages: dict[str, int] = {}
        for r in rows:
            if r["keyword"] in g:
                pages[r["url"]] = min(r["position"],
                                      pages.get(r["url"], 10**9))
        if len(pages) > 1:
            out.append({"keywords": list(g), "pages": [
                {"url": u, "best_position": p}
                for u, p in sorted(pages.items(), key=lambda x: x[1])]})
    return out
