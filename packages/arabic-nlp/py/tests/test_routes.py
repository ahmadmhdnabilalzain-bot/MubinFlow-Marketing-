import routes


def test_gulf_cities_add_up_to_one_region():
    scores = {"DOH": 0.3, "RIY": 0.25, "MUS": 0.15, "CAI": 0.3}
    assert routes.choose(scores)[0] == "gulf"


def test_close_call_is_unsure():
    scores = {"DOH": 0.3, "CAI": 0.28, "MSA": 0.2}
    assert routes.choose(scores)[0] == "unsure"


def test_low_confidence_is_unsure():
    scores = {"DOH": 0.1, "CAI": 0.1, "BEI": 0.1, "MSA": 0.1}
    assert routes.choose(scores)[0] == "unsure"


def test_no_uae_label_exists():
    assert "ABU" not in routes.REGION
    assert "uae" not in routes.ROUTES


def test_unknown_label_is_unsure():
    assert routes.region_of("XXX") == "unsure"
