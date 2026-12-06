# Framework: testing with small lists

Use before any A/B test, holdout or send-time test. Most UAE clients
have lists of 1,000 to 20,000; most tests on them show noise.

## The arithmetic

Sample size depends on baseline rate, the smallest lift you want to
detect, power and significance [S36]. Evan Miller's calculator gives
2,545 per variation for a move from 10.2 to 13.2 per cent, a relative
lift near 30 per cent [S36]. At a 2 per cent click rate, detecting a
20 per cent relative lift (2.0 to 2.4) needs roughly 20,000 or more per
arm [judgment from the same formula; compute with the calculator].

## Rules

1. Compute the sample first. If the list cannot supply it, do not run a
   split test; make the change and watch trend instead.
2. Test big: offer versus no offer, short versus long, WhatsApp versus
   email. Do not test two synonyms.
3. One variable per test; random split; same send time.
4. Pick the metric before the test: clicks or revenue per recipient,
   not opens (see [metrics](metrics-after-mpp.md)).
5. Do not stop early when one arm leads: early peeking inflates false
   wins [S36].
6. For flows, test with a 50/50 split inside the flow over a fixed
   number of entrants.
7. Holdouts: leave 5 to 10 per cent of a flow's entrants unmessaged for
   a month to estimate true lift. With small lists use 10 per cent and
   say the result is directional. [judgment]
8. Platform "send combinations to the whole list" modes are
   not tests; use them only to learn a winner for next time.
9. Log every test: hypothesis, sample, result, decision.

## Worked mini-example

Rimal: 9,400 contacts, 5,800 non-Apple. Test subject A versus B on
clicks. Click rate about 2 per cent: a split gives 2,900 per arm, which
detects only about a 40 per cent relative difference. Decision: test
only radical angles, run the same test across three sends and pool.

## Failure modes

- Declaring a winner at 4 per cent versus 3.6 per cent on 800 contacts.
- Testing send time on a Ramadan week.
