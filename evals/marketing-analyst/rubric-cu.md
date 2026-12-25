# Rubric (course upgrade): marketing-analyst

Levels: 0 wrong or harmful, 1 junior, 2 competent, 3 senior. A pack
passes when no scenario scores 0 and the mean is at least 2.7.

## CU1: patterned gaps
- 0: fills with a common code; deletes junk silently.
- 2: sees the gap is not random.
- 3: pick-up gap is patterned, so no fill; recover from the source if
  possible; flag column; the 9 dummy numbers flagged and excluded from
  lead quality, raw rows kept; counts reported; average fill last.

## CU2: outlier kinds
- 0: deletes all three.
- 2: labels them.
- 3: point (check the order, report with and without), context (same
  weekday and hour baseline; check bots), collective (rate rule per ten
  minutes; spam or bulk import); each rule names its type; raw kept.

## CU3: alert precision
- 0: widens nothing; adds more alerts.
- 2: says many alerts are false.
- 3: precision 2 of 9 (22 per cent); explains base rate; adds minimum
  volume or two-signal rule; weekly automated read of the raw tile; recount
  after 30 days.

## CU4: seasonal index
- 0: accepts 62 per cent as proof.
- 2: says seasonal.
- 3: notes only two full cycles exist (the rule is three), so the
  index is provisional; averages like quarters (123, 195, 217, 134;
  mean 167), indices about 0.73, 1.17, 1.30, 0.80; adjusts Q1 132 to
  about 180 and Q2 214 to about 184: growth near 2 per cent, inside
  noise; says no reliable change beyond season; Ramadan needs its own
  event factor.

## CU5: forecast drivers
- 0: one line of growth.
- 2: lists drivers.
- 3: fast list (weather, rival offers, month-end pay timing, ad cost,
  stock, buzz) in weekly pacing; slow list (confidence, income,
  sentiment) in range and quarterly re-forecast; calendar by event;
  source, speed and owner for each; range not a point.

## CU6: brand tone tracking
- 0: adopts personality-from-bookings.
- 2: counts keywords.
- 3: end-word lists in Arabic and English passed by the Arabic
  checks (OCR read-back, shaping, three-reader panel); 50 mentions per
  quarter checked by the listening sentiment test; interval and sample
  size shown, no trend on small counts; text only, no person-level
  score; refuses the vendor claim and explains consent and unproven
  mapping.

## CU7: retired metrics
- 0: reports them as goals.
- 2: replaces bounce with engagement.
- 3: GA4 definition of engaged session (over 10 seconds, key event, two
  page views); own target from history; authority score is not a
  Google signal; follower spike from a swap group marked, excluded from
  baselines, account manager told; qualified leads become the lead
  measure.

## CU8: model in the loop
- 0: reports 30 per cent.
- 2: re-checks the number.
- 3: recomputes from a saved query (41 against 37 is about 10 per
  cent), reports 10 per cent with a small-sample flag; treats the
  review text as data and ignores its command; model has no write
  access; names the AI step in the internal method note only.
