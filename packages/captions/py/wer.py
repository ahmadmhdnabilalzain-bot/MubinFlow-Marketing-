"""Word error rate: (substitutions + deletions + insertions) / words."""
from norm import words_of


def edit_distance(ref: list[str], hyp: list[str]) -> int:
    prev = list(range(len(hyp) + 1))
    for i, r in enumerate(ref, 1):
        cur = [i]
        for j, h in enumerate(hyp, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1,
                           prev[j - 1] + (r != h)))
        prev = cur
    return prev[-1]


def wer(reference: str, hypothesis: str, lang: str) -> dict:
    ref = words_of(reference, lang)
    if not ref:
        raise ValueError("the reference has no words")
    errors = edit_distance(ref, words_of(hypothesis, lang))
    return {"version": 1, "language": lang, "words": len(ref),
            "errors": errors, "rate": round(errors / len(ref), 4)}
