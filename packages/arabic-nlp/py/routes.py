"""Turn a dialect label into a route for the copy and reply agents.

MADAR-26 labels are cities, not countries. There is no UAE city in
the set, so a UAE comment lands on a neighbour (often Doha, Riyadh or
Muscat) or on Modern Standard Arabic. The route is therefore the
Gulf group, never a country.
"""
REGION = {
    "DOH": "gulf", "MUS": "gulf", "RIY": "gulf", "JED": "gulf",
    "BAG": "iraq", "BAS": "iraq", "MOS": "iraq",
    "ALE": "levant", "AMM": "levant", "BEI": "levant",
    "DAM": "levant", "JER": "levant", "SAL": "levant",
    "ALX": "egypt", "ASW": "egypt", "CAI": "egypt",
    "KHA": "sudan",
    "ALG": "maghreb", "FES": "maghreb", "RAB": "maghreb",
    "SFX": "maghreb", "TRI": "maghreb", "TUN": "maghreb",
    "BEN": "maghreb",
    "SAN": "yemen",
    "MSA": "msa",
}
MIN_CONFIDENCE = 0.45
MIN_MARGIN = 0.10
ROUTES = sorted(set(REGION.values()) | {"unsure"})


def region_of(label: str) -> str:
    return REGION.get(label, "unsure")


def region_scores(scores: dict) -> dict:
    """Add the city scores up per region."""
    out: dict = {}
    for label, value in scores.items():
        r = region_of(label)
        out[r] = out.get(r, 0.0) + float(value)
    return out


def choose(scores: dict) -> tuple[str, float, str]:
    """Return (route, confidence, why). Confidence is the share of
    the winning region, so a Gulf comment split across Doha, Riyadh
    and Muscat still counts as Gulf."""
    regions = region_scores(scores)
    ranked = sorted(regions.items(), key=lambda kv: -kv[1])
    if not ranked:
        return "unsure", 0.0, "the model gave no scores"
    top, conf = ranked[0]
    second = ranked[1][1] if len(ranked) > 1 else 0.0
    if conf < MIN_CONFIDENCE:
        return "unsure", conf, "top region below the confidence floor"
    if conf - second < MIN_MARGIN:
        return "unsure", conf, "top two regions too close to call"
    return top, conf, "clear"
