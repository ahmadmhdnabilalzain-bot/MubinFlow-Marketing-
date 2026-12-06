# Framework: testing with small lists

Use before any A/B test, holdout or send-time test. Most UAE clients
have lists of 1,000 to 20,000; most tests on them show noise. The
formula, power, peeking and multiple-comparison rules live in the
[measurement](../../measurement/SKILL.md) pack (test statistics file);
this file applies them to owned channels and uses its figures.

## The arithmetic (measurement pack formula)

Per arm, for 5 per cent significance and 80 per cent power:
n = (1.96 + 0.8416)^2 x [p1(1-p1) + p2(1-p2)] / (p1 - p2)^2.
Worked by script for a 2 per cent click rate:

- a 20 per cent relative lift (2.0 to 2.4) needs about 21,100 per arm;
- 40 per cent (to 2.8) needs about 5,740 per arm;
- 60 per cent (to 3.2) needs about 2,760 per arm;
- 100 per cent (to 4.0) needs about 1,140 per arm.

For a 10 per cent baseline, a 20 per cent lift needs about 3,800 per
arm. Lower baselines need far more contacts.

## Rules

1. Compute the sample first. If the list cannot supply it, do not run a
   split test; make the change and watch the trend instead.
2. Test big: offer versus no offer, short versus long, WhatsApp versus
   email. Do not test two synonyms.
3. One variable per test; random split; same send time.
4. Pick the metric before the test: clicks or revenue per recipient,
   not opens (see [metrics](metrics-after-mpp.md)).
5. Do not stop early or peek at a winner; follow the measurement pack's
   stopping rules.
6. For flows, split 50/50 inside the flow over a fixed number of
   entrants and a fixed end date.
7. Holdouts: leave 5 to 10 per cent of a flow's entrants unmessaged for
   a month to estimate true lift. With small lists use 10 per cent and
   say the result is directional. [judgment]
8. Platform "send combinations to the whole list" modes are not tests;
   use them only to learn a likely winner for next time.
9. Log every test: hypothesis, sample, result, decision. The CRO
   specialist's `experiment-plan` holds the design for shared tests.

## Worked mini-example

Rimal Roastery: 9,400 addresses, 6,100 with consent on record, so the
sendable list is 6,100 and a split gives 3,050 per arm. At a 2 per cent
click rate that detects only about a 57 per cent relative difference
(2.0 to about 3.1 per cent). Opens are not a fair test metric: 62 per
cent of Rimal's opens come from Apple Mail. Decision: test only radical
angles, and run the same test across three sends and pool, or accept a
directional read.

## Failure modes

- Declaring a winner at 4.0 versus 3.6 per cent on 800 contacts.
- Testing send time in a Ramadan week, when behaviour is shifted.
