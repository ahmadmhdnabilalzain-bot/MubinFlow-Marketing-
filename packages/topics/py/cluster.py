"""Keyword and comment clustering on BERTopic, plus a topical map."""
import numpy as np
from bertopic import BERTopic
from bertopic.dimensionality import BaseDimensionalityReduction
from sklearn.cluster import AgglomerativeClustering, KMeans
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.metrics import silhouette_score

MIN_ITEMS = 10
SMALL = 30
BIG = 300
STOP = ["the", "a", "an", "and", "or", "of", "in", "to", "for", "is",
        "on", "with", "it", "at", "my", "your", "this", "that", "are",
        "في", "من", "على", "إلى", "عن", "مع", "هذا", "هذه", "و", "أن"]


class Refused(Exception):
    pass


def pick_k(emb: np.ndarray, want: int | None) -> int:
    if want:
        return max(2, min(want, len(emb) - 1))
    best, best_k = -2.0, 2
    for k in range(2, min(12, len(emb) // 3) + 1):
        lab = KMeans(k, n_init=10, random_state=1).fit_predict(emb)
        if len(set(lab)) < 2:
            continue
        s = silhouette_score(emb, lab)
        if s > best:
            best, best_k = s, k
    return best_k


def build_model(emb: np.ndarray, want: int | None) -> BERTopic:
    vec = CountVectorizer(token_pattern=r"(?u)\b\w\w+\b",
                          ngram_range=(1, 2), stop_words=STOP)
    if len(emb) >= BIG and not want:
        return BERTopic(embedding_model=None, vectorizer_model=vec,
                        language="multilingual",
                        calculate_probabilities=False)
    km = KMeans(pick_k(emb, want), n_init=10, random_state=1)
    # language="multilingual": the default strips every non-Latin letter.
    return BERTopic(embedding_model=None, vectorizer_model=vec,
                    language="multilingual", umap_model=BaseDimensionalityReduction(),
                    hdbscan_model=km, calculate_probabilities=False)


def fit(texts: list[str], emb: np.ndarray, want: int | None):
    if len(texts) < MIN_ITEMS:
        raise Refused(f"{len(texts)} items; at least {MIN_ITEMS} needed")
    model = build_model(emb, want)
    labels, _ = model.fit_transform(texts, embeddings=emb)
    return model, np.asarray(labels)


def topic_rows(model, labels, texts, emb, volume) -> list[dict]:
    rows = []
    for tid in sorted(set(int(t) for t in labels if t >= 0)):
        idx = [i for i, t in enumerate(labels) if t == tid]
        terms = [w for w, _ in model.get_topic(tid)][:6]
        centre = emb[idx].mean(axis=0)
        near = idx[int(np.argmax(emb[idx] @ centre))]
        rows.append({"id": tid, "label": " ".join([w for w in terms if " " not in w][:3]),
                     "terms": terms, "size": len(idx), "items": idx,
                     "volume": float(sum(volume[i] for i in idx)),
                     "representative": texts[near],
                     "centre": centre})
    return rows


def topical_map(rows: list[dict]) -> list[dict]:
    """Group topics into pillars; the biggest topic names the pillar."""
    if len(rows) < 3:
        return [{"label": r["label"], "topics": [r["id"]]} for r in rows]
    cen = np.vstack([r["centre"] for r in rows])
    n = max(2, round(len(rows) ** 0.5))
    lab = AgglomerativeClustering(n_clusters=n).fit_predict(cen)
    pillars = []
    for g in sorted(set(lab)):
        mem = [r for r, x in zip(rows, lab) if x == g]
        top = max(mem, key=lambda r: (r["volume"], r["size"]))
        pillars.append({"label": top["label"],
                        "topics": [r["id"] for r in mem]})
    return pillars


def trust(n: int, outliers: int) -> dict:
    why = []
    if n < SMALL:
        why.append(f"only {n} items; groups can shift with a few more")
    if outliers > n * 0.4:
        why.append("over 40 per cent of items fit no group")
    return {"verdict": "caution" if why else "ok", "reasons": why}
