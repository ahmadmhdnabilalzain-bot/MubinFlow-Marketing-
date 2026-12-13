"""Tokenise Arabic comments with CAMeL Tools (offline, no model)."""
from camel_tools.tokenizers.word import simple_word_tokenize
from camel_tools.utils.dediac import dediac_ar
from camel_tools.utils.normalize import normalize_alef_ar


def clean(text: str) -> str:
    """Drop vowel marks and unify alef shapes, for matching only."""
    return normalize_alef_ar(dediac_ar(text))


def tokens(text: str) -> list[str]:
    return simple_word_tokenize(dediac_ar(text))


def words(text: str) -> list[str]:
    """Tokens that are not just punctuation."""
    return [t for t in tokens(text) if any(c.isalnum() for c in t)]
