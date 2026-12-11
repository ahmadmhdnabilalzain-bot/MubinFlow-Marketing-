"""The models behind a port: real CAMeL models, or recorded answers.

A backend has dialect(texts) -> [{label: score}] and
sentiment(texts) -> [{label: score}]. Tests use RecordedBackend.
"""
import json


class RecordedBackend:
    """Answers stored in a JSON file: a list of objects with a
    `text` and a `recorded` object holding `dialect` and `sentiment`
    score maps."""

    def __init__(self, path: str):
        with open(path, encoding="utf-8") as f:
            rows = json.load(f)["comments"]
        self.by_text = {r["text"]: r["recorded"] for r in rows}

    def _get(self, text: str, kind: str) -> dict:
        row = self.by_text.get(text)
        if row is None:
            raise KeyError("no recorded answer for this text")
        return row[kind]

    def dialect(self, texts):
        return [self._get(t, "dialect") for t in texts]

    def sentiment(self, texts):
        return [self._get(t, "sentiment") for t in texts]


class CamelBackend:
    """The real models. Needs requirements-models.txt and the model
    downloads (camel_data -i dialectid-model26; the sentiment model
    comes from Hugging Face on first use)."""

    SENTIMENT = "CAMeL-Lab/bert-base-arabic-camelbert-mix-sentiment"

    def __init__(self):
        from camel_tools.dialectid import DialectIdentifier
        from transformers import pipeline
        self._did = DialectIdentifier.pretrained()
        self._sent = pipeline("text-classification",
                              model=self.SENTIMENT, top_k=None)

    def dialect(self, texts):
        return [dict(p.scores) for p in self._did.predict(texts)]

    def sentiment(self, texts):
        out = self._sent(list(texts), truncation=True, max_length=512)
        return [{r["label"]: r["score"] for r in row} for row in out]
