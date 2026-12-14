# Multivariate tests and multi-armed bandits

Use when someone proposes testing several elements at once, or an allocation
that "shifts traffic to the winner". Not for a plain A/B question, which is the
default; read [test statistics](../../frameworks/test-statistics.md) first.

Decision rule: the default is a two-arm A/B test. Use a multivariate
design only with traffic for every cell; use a bandit only when the
decision has a short life and no lasting learning is needed.

Map: multivariate from "Multivariate"; bandits from "Bandits"; the
numbers table from "Cells and traffic"; selection from "Choosing".

## Multivariate

A multivariate test crosses elements: two headlines and three images
and two buttons is 2 x 3 x 2 = 12 cells [S5523]. Each cell needs the
sample of a whole A/B test. It can show interaction (headline A works
only with image C), which a chain of A/B tests cannot [S5523].
- Full factorial: every cell; clean but costly.
- Fractional factorial: a chosen subset of cells; cheaper but effects
  are aliased, so you cannot tell which variable caused a difference
  [S5523].

### Cells and traffic

Sample per cell = the per-arm sample from [test
statistics](../../frameworks/test-statistics.md). Total = per-cell sample x
cells. Worked: a page with a 4 percent rate, aiming to detect a 15 percent
relative lift at 95 percent confidence, 80 percent power needs about 18,000
visitors per arm (standard two-proportion sizing; confirm with the sizing step
in [test statistics](../../frameworks/test-statistics.md)). Twelve cells need
12 x 18,000 = 216,000 visitors; at 30,000 visits a month that is over seven
months. Sources suggest about 50,000 weekly conversions as a floor for 27 cells
[S5523]: for a UAE site that is far above nearly every client.

Starting point: never above 4 cells (2 x 2), and only above 100,000
visitors a month on the page [judgment]. Depart: sequential A/B tests
on one element at a time, learning per step.
Trap: reading each element's "winner" from cell means when cells have
tiny samples; the winning cell flips from week to week [S5523]. Another
trap: declaring an interaction from noise without a pre-registered
contrast.

## Bandits

A bandit sends more traffic to the arm that looks better as data
arrives; Thompson sampling draws from each arm's belief about its rate
[S5521][S5522]. The aim is to cut regret, the sales lost to the worse arm
during the test, not to give a clean read.
- A/B tests maximise learning; bandits maximise value during the test;
  if the winner will run for months, learning usually wins [S5522].
- With three or fewer variations a planned A/B test is faster to a
  winner and simpler to read [S5520]. Thompson sampling beat simple
  adaptive allocation in regret in those simulations [S5520].
- A bandit gives no usual p-values or interval [S5522]; reading uses a
  posterior chance of being best, and does not suit guardrail checks.
- Rewards that arrive late (a booking confirmed days later) break the
  idea; the bandit shifts on the wrong data.
Starting point: a bandit only for a short-lived thing: a campaign
banner for a three-day sale, the order of 8 offers on a home page for a
week, headline variants for an ad that ends Friday [S5522].
Depart: a long-lived page, where you learn once and ship.
Trap: ending a bandit by "the one with most traffic wins" with no
check; its sample ratio is intentionally uneven, so the SRM check
does not apply as in A/B.

## Choosing

- A/B test: fits any lasting change, a guardrail metric, a decision to
  document; not an offer lasting a weekend.
- A/B/n (3 to 5 arms): fits a headline set; each arm needs the sample and
  multiplicity grows, see [test
  statistics](../../frameworks/test-statistics.md).
- Multivariate: fits a very high traffic page and a real doubt about
  interaction; does not fit a UAE lead-gen client under 100,000 visits a
  month.
- Bandit: fits a short campaign with 5 or more arms and a fast
  metric (click); does not fit a lead-quality or revenue-per-visit
  decision.
- Sequential A/B tests: fits low traffic, one element at a time.
Failure modes: using "bandit" mode on a vendor tool to avoid sample
size work; combining three changes then claiming which one worked.
First check when a bandit favours the first arm: was its start
balanced or biased by an early lucky run?
