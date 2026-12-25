# Framework: testing with small lists

Verified: 2026-12-14. Platform thresholds were read from Klaviyo's help
pages [S12120 to S12123]; the simulation figures were run on the same
day with `scripts/win-probability-sim.mjs` (seeded, flat prior).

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

## What a platform calls "significant" is not power

Klaviyo's labels, read 2026-12-14:
- Campaign test: "statistically significant" needs more than 50
  delivered per variation and a win probability above 90 per cent;
  "promising" is 75 to 90; "not significant" is 75 or lower with more
  than 1,800 per variation, or under 60 with under 4 points between
  the top two; anything with 50 or fewer per variation is
  "inconclusive" [S12120].
- Flow test: more than 500 delivered per variation, at least 10
  recipients who did the winning action, win probability above 90 per
  cent, and the leading range overlapping each other range by under
  10 per cent [S12121].
- Win probability is the chance the variation has the highest rate on
  the chosen metric, from the test data; the label does not promise
  the same result with another audience, message or send time [S12120].
- A test on open rate counts Apple's automatic opens; where Apple Mail
  is above about 45 per cent of opens the vendor suggests a report
  that separates them, and a click metric instead [S12123].

What that means on a small list (simulated 2026-12-14, a flat prior;
the vendor's own method is not published):
- With no true difference at all, a ">90 per cent either way" rule
  still names a winner in about 1 test in 5 (18.5 per cent at 1,000 per
  arm, 2 per cent click rate; the script's `--aa` mode).
- With a real 40 per cent lift (2.0 to 2.8 per cent), the 90 per cent
  line is crossed in about 45 per cent of tests at 1,000 per arm and
  about 79 per cent at 3,000. The frequentist figure in the arithmetic
  above is 5,740 per arm for 80 per cent power.
- So a "significant" label on a list of a few thousand is a prompt to
  repeat, not a result. Repeat it: the vendor itself says to retest a
  promising or not-significant result 2 or 3 times and then move on
  [S12120]. Two matching results in the same direction are worth far
  more than one label [judgment].

Platform settings to know before a test [S12122] [S12123]:
- Test size: with a test below 100 per cent of recipients, a 40 per
  cent test with a 6-hour duration sends 20 per cent each of A and B,
  then the winner to the rest. The vendor recommends a size and a
  duration from audience size and metric; set the duration to the
  metric's own clock (a placed order needs longer than a click).
- A send-time test goes to 100 per cent, so no audience is left for a
  winner; use it for learning, not for a rollout.
- At most 4 variations of one variable; one change at a time; do not
  edit a live test, start a new one (a flow email offers "End and
  publish new test").
- The vendor's smart choice "personalized variations" needs at least
  400,000 profiles on the account [S12123]: not a small-list tool.
- Hold the winning metric fixed: click rate or revenue per recipient.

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
9. Log every test: hypothesis, sample, result, decision. The Conversion
   Specialist's `experiment-plan` holds the design for shared tests.

## Worked mini-example

Rimal Roastery: 9,400 addresses, 6,100 with consent on record, so the
sendable list is 6,100 and a split gives 3,050 per arm. At a 2 per cent
click rate that detects only about a 57 per cent relative difference
(2.0 to about 3.1 per cent). Opens are not a fair test metric: 62 per
cent of Rimal's opens come from Apple Mail. Decision: test only radical
angles, and run the same test across three sends and pool, or accept a
directional read.

## Choosing

- List under 3,000 sendable and a subject-line question: do not split.
  Send the change to everyone and compare to the last six sends' click
  trend. A split cannot pay for itself.
- List of 3,000 to 10,000 and a big angle (offer against none): one
  split at 50/50, click or revenue per recipient as the metric, repeat
  the test on the next two sends and pool; treat one "significant"
  label as a prompt to repeat.
- List above 20,000 with weekly sends: a proper power calculation, a
  fixed end, and a 10 per cent holdout once a quarter.
- A flow with fewer than 500 entrants per branch a month: split by
  time (first half of the year against second) is weak; instead run the
  A/B test until 500 per variation and at least 10 conversions, which
  may take quarters. Not the platform's auto-winner: it can pick on
  noise.
- Send time: test across 4 or more sends and compare medians, not one
  send, and avoid Ramadan weeks and the days around Eid.
- Personalised variations or multi-armed tests: only at 400,000
  profiles and above; not here.

## Quality gate

- The sample need was computed and written before the test.
- The metric is clicks or revenue per recipient, set in advance.
- The platform label was read with its thresholds, not as proof.
- The result is logged with hypothesis, n, label and decision.
- A "significant" result on under 3,000 per arm is repeated once.

## Failure modes

- Declaring a winner at 4.0 versus 3.6 per cent on 800 contacts.
- Testing send time in a Ramadan week, when behaviour is shifted.
- Stopping the test the moment the label turns green: the label can
  appear and vanish while data comes in. Fix the end date first.
- Reading "inconclusive" as "no difference": it means too little data.
