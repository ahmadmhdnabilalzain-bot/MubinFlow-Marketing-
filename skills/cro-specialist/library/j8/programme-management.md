# Programme management: maturity, velocity and buy-in

Verified: 2026-12-14. Read when a client "does CRO" with no routine, when
tests stop shipping, or when a stakeholder wants proof the work pays.
Backlog scoring is in [prioritisation models](prioritisation-models.md);
the log is in [rollout and learning](../../playbooks/rollout-and-learning.md).

Decision rule: place the programme on the five-step scale below before
proposing anything; recommend only the next step, never two steps ahead.
Not read: Speero's maturity model page returned "not found" on
2026-12-14, so the scale is this pack's own [judgment], not theirs.

## The scale (judgment)

1. Ad hoc: changes by opinion, no log. Next: fix tracking, one baseline.
2. Repeatable: a backlog and some tests, no stopping rules. Next: write
   plans before launch.
3. Governed: plans, QA, a log, one decision metric. Next: add velocity
   and a monthly review.
4. Learning: insights reused, research feeds the backlog. Next: share
   learning across teams and brands.
5. Embedded: teams propose tests, metrics tie to revenue. Next: raise
   ambition and audit bias.

A small UAE firm with one page and one analyst can live at step 3 and be
right. The scale is a map, not a target.

## Velocity: what to count

- Tests launched per month, tests decided, days from idea to decision.
- Share with a clear verdict (win, loss, flat); a programme where
  everything is "inconclusive" has a power problem.
- Win rate: Bing reported fewer than a third of tests moved their target
  metric [S27]. Plan on about one win in three; a 70% win rate means
  tests are too safe or reported loosely [judgment].
- Starting point: one test live per page with traffic, run for two weeks
  and a decision in under five. Departure: with traffic for two parallel
  tests on separate pages, run two, never on one page's money path.
- The constraint is usually traffic, then build time, then decisions.
  Find which with a month of dates (idea, build, QA, live, decision).

## Report value honestly

Report per test: lift with interval, the decision, cost (hours, fees) and
the lift's annual value at the interval's low end. Sum the low ends, not
the points, and discount for novelty fade
([rollout](../../playbooks/rollout-and-learning.md)). Never sum wins
against a changing baseline without a holdout of 5 to 10% of traffic kept
on the old experience for a quarter [judgment].

## Buy-in

1. Start with the owner's question in the owner's words: "why do carts
   not become orders?".
2. Show the loss first (a funnel with money), then the test plan.
3. Agree decision rights before the first test: who can stop, who can
   ship, and the metric that decides ([experiment
   plan](../../playbooks/experiment-plan.md)).
4. Send a monthly written review: decided tests, next three, one
   learning (no meetings). The rule for an HiPPO idea: score it with
   the same sheet;
   if it scores low, test it small or log it. Research-driven ideas
   should outrank opinion ideas on the same sheet [S8409].
5. The agent decides what an owner would; no escalation of method.

## Choosing

- Step-up plan: fits clients at steps 1 to 2.
- Velocity audit: fits steps 3 and up with a stalled flow.
- Holdout reporting: fits clients who must justify the package.
- Not fit: heavy governance for a site with 300 conversions a month.

## Trap

Reporting tests run as value delivered; chasing velocity by shipping
untested; adopting a maturity scale as a sales pitch. Failure modes: no
dates in the log, wins summed at their points, no decision rights.
