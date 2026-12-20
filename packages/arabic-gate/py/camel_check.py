"""CAMeL Tools checks for the Arabic gate (LEDGER 4me), run on this
machine. Input on stdin: a JSON list of {"id", "ar"}. Output on stdout:
a JSON list of findings {"line", "excerpt", "message", "fix"?}. Data is
read from CAMELTOOLS_DATA (camel_data -i morphology-db-msa-r13
disambig-mle-calima-msa-r13 dialectid-model26). Nothing leaves the
machine."""
import json
import re
import sys
import warnings

warnings.filterwarnings("ignore")
from camel_tools.dialectid import DIDModel26  # noqa: E402
from camel_tools.disambig.mle import MLEDisambiguator  # noqa: E402
from camel_tools.morphology.analyzer import Analyzer  # noqa: E402
from camel_tools.morphology.database import MorphologyDB  # noqa: E402
from camel_tools.tokenizers.word import simple_word_tokenize  # noqa: E402
from camel_tools.utils.dediac import dediac_ar  # noqa: E402

ARABIC = re.compile(r"^[\u0621-\u064A]+$")
# Numbers three to ten: the form with ta marbuta counts a masculine noun.
NUMS = ["ثلاث", "أربع", "خمس", "ست", "سبع", "ثماني", "تسع", "عشر"]
DIALECT_AT = 0.9


def hit(line, excerpt, message, fix=None):
    out = {"line": line, "excerpt": excerpt, "message": message}
    if fix:
        out["fix"] = fix
    return out


def spelling(an, line, tokens):
    """A word the lexicon knows only under another spelling (hamza,
    ta marbuta, ya and alif maqsura), or does not know at all."""
    out = []
    for w in tokens:
        if not ARABIC.match(w):
            continue
        reads = an.analyze(w)
        if re.sub("^[وف]", "", w).startswith("ا") and any(r["pos"] == "verb" for r in reads):
            continue  # an imperative: the lexicon shows hamza, wrongly
        forms = [dediac_ar(r["diac"]) for r in reads]
        if reads and w not in forms:
            want = dediac_ar(reads[0]["diac"])
            out.append(hit(line, w, "spelling: the lexicon writes this "
                           "word as " + want, want))
        elif not reads:
            out.append(hit(line, w, "unknown to the lexicon of Modern "
                           "Standard Arabic"))
    return out


def feats(w):
    x = w.analyses[0].analysis
    return x["pos"], x.get("gen"), x.get("num"), x.get("stt")


def pair_fault(a, b):
    """Why a head and the word after it disagree, or None."""
    (_, ag, an, _), (_, bg, bn, _) = a, b
    if "-" in (ag, bg, an, bn) or "na" in (ag, bg):
        return None
    if an == "p":
        return "plural noun with a masculine singular adjective" \
            if (bn, bg) == ("s", "m") else None
    if an != bn:
        return "number does not agree"
    return "gender does not agree" if ag != bg else None


def agreement(line, words):
    out = []
    for i in range(len(words) - 1):
        a, b = feats(words[i]), feats(words[i + 1])
        dem = a[0] == "pron_dem" and b[0] == "noun" and b[3] == "d"
        adj = a[0] == "noun" and a[3] == "d" and b[0] == "adj"
        why = pair_fault(a, b) if dem else None
        if adj:
            why = pair_fault(a, b)
        if dem and a[2] == "p":
            why = None
        if why:
            out.append(hit(line, words[i].word + " " + words[i + 1].word,
                           "agreement: " + why))
    return out


def counted(line, words):
    out = []
    for i in range(len(words) - 1):
        w = words[i].word
        stem = w[:-1] if w.endswith("ة") else w
        n = feats(words[i + 1])
        if stem not in NUMS or n[0] != "noun" or n[2] != "p":
            continue
        masc = n[1] == "m"
        if masc != w.endswith("ة") and n[1] in ("m", "f"):
            out.append(hit(line, w + " " + words[i + 1].word,
                           "agreement: number and counted noun differ "
                           "in gender"))
    return out


def dialect(did, line, text):
    r = did.predict([text], "region")[0]
    top = max(r.scores, key=r.scores.get)
    if top != "Modern Standard Arabic" and r.scores[top] >= DIALECT_AT:
        return [hit(line, text, "dialect: reads as " + top + " Arabic, "
                    "not Modern Standard Arabic")]
    return []


def dialect_uae(did, line, text):
    """LEDGER 4fq: UAE only. Modern Standard Arabic and Gulf Arabic pass;
    a line that reads as another region's Arabic is a finding."""
    r = did.predict([text], "region")[0]
    top = max(r.scores, key=r.scores.get)
    if top not in ("Modern Standard Arabic", "Gulf") \
            and r.scores[top] >= DIALECT_AT:
        return [hit(line, text, "dialect: reads as " + top + " Arabic, "
                    "not Gulf or Modern Standard Arabic")]
    return []


def main():
    lines = json.load(sys.stdin)
    mle = MLEDisambiguator.pretrained("calima-msa-r13")
    an = Analyzer(MorphologyDB.builtin_db("calima-msa-r13"))
    uae = "--dialect-uae" in sys.argv
    did = DIDModel26.pretrained() if uae or "--dialect" in sys.argv \
        else None
    check = dialect_uae if uae else dialect
    found = []
    for l in lines:
        tokens = simple_word_tokenize(l["ar"])
        words = mle.disambiguate(tokens)
        found += spelling(an, l["id"], tokens)
        for f in (agreement, counted):
            found += f(l["id"], words)
        if did:
            found += check(did, l["id"], l["ar"])
    json.dump(found, sys.stdout, ensure_ascii=False)


if __name__ == "__main__":
    main()
