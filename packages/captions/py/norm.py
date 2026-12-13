"""Make two transcripts comparable before counting word errors."""
import re
import unicodedata

# Arabic marks that change how a word is written but not which word it
# is: short vowels, the shadda, the dagger alef and the tatweel.
_MARKS = re.compile("[ؐ-ًؚ-ٰٟـ]")
_ALEF = str.maketrans("أإآٱ", "اااا")
_PUNCT = re.compile(r"[^\w\s]", re.UNICODE)


def words_of(text: str, lang: str) -> list[str]:
    text = unicodedata.normalize("NFKC", text).lower()
    if lang == "ar":
        text = _MARKS.sub("", text).translate(_ALEF)
        text = text.replace("ى", "ي").replace("ة", "ه")
        text = text.translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789"))
    return _PUNCT.sub(" ", text).split()
