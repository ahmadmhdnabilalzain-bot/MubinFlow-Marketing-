"""Join tokenising, dialect routing and sentiment for each comment."""
import routes
import tokenise

SENT_FLOOR = 0.60
LIMITS = [
    "The dialect model names cities, and none is in the UAE. Emirati"
    " comments are told apart from Gulf neighbours (Qatar, Oman,"
    " Saudi Arabia) by no one: all of them route to 'gulf'.",
    "Short comments, emoji-only comments and Arabizi (Arabic in"
    " Latin letters) are not reliable inputs.",
    "The sentiment model is a baseline trained mostly on Modern"
    " Standard Arabic and mixed text. Dialect, sarcasm and mixed"
    " Arabic and English lower its accuracy.",
]


def top(scores: dict) -> tuple[str, float]:
    label = max(scores, key=lambda k: scores[k])
    return label, float(scores[label])


def one(row: dict, did: dict, sent: dict) -> dict:
    words = tokenise.words(row["text"])
    city, _ = top(did)
    route, conf, why = routes.choose(did)
    label, sconf = top(sent)
    notes = [] if why == "clear" else [why]
    if len(words) < 3:
        notes.append("fewer than three words: weak evidence")
    reliable = sconf >= SENT_FLOOR and len(words) >= 3
    return {
        "id": row["id"],
        "tokens": words,
        "dialect": {"city": city, "route": route,
                    "confidence": round(conf, 4)},
        "sentiment": {"label": label,
                      "confidence": round(sconf, 4),
                      "reliable": reliable},
        "notes": notes,
    }


def run(rows: list[dict], backend) -> dict:
    texts = [r["text"] for r in rows]
    did = backend.dialect(texts)
    sent = backend.sentiment(texts)
    results = [one(r, d, s) for r, d, s in zip(rows, did, sent)]
    return {"version": 1, "count": len(results),
            "results": results, "limits": LIMITS}
