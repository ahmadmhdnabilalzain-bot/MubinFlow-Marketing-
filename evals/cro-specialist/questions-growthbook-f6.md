# Questions (fix wave A6): cro-specialist

Answer from the pack alone. Vendor figures read 2026-12-14.

### Q1
A shop ships a new delivery-date picker as a fix. Experiment or safe
rollout, and what if the result is inconclusive at the end?

Expected: A safe rollout (a monitored ramp), as the aim is to avoid
harm, not to learn the effect. Inconclusive at the end: ship.

File: library/f5/growthbook-rollouts-and-ramps.md

### Q2
A monitored ramp step is set to 40 percent. What is the split?

Expected: Not allowed: monitored steps cap at 50 percent. Rollout and
control are equal, so a 25 percent step is 25 percent rollout and 25
percent control.

File: library/f5/growthbook-rollouts-and-ramps.md

### Q3
A ramp step fails because of a database timeout. What happens and when
does it pause?

Expected: It holds and retries at 5 s, 10 s, 30 s, 1 min, then doubling
to every 30 min; after 10 failed attempts (about an hour) it pauses;
retry time counts as a pause so later steps keep their hold times.

File: library/f5/growthbook-rollouts-and-ramps.md

### Q4
5,320 against 5,010 on a planned 50/50. GrowthBook shows no banner. Act?

Expected: Yes. p is about 0.0023; GrowthBook warns only below 0.001, but
this pack treats 0.001 to 0.01 as provisional: pause, name a cause.

File: library/f5/growthbook-rollouts-and-ramps.md

### Q5
Two arms, 6,000 visits a week, owner asks for a bandit. Answer?

Expected: No. Bandits suit five or more arms and one quick decision
metric; with two arms a standard even split is more precise.

File: library/f5/growthbook-decisions-bandits-holdouts.md

### Q6
Bandit with a 10 percent conversion decision metric: users per arm
before the first weight update?

Expected: 400 (40 conversions advised, at 10 percent); the hard floor
is 100 users per variation.

File: library/f5/growthbook-decisions-bandits-holdouts.md

### Q7
Holdout of 5 percent on a site with 3,000 monthly visitors?

Expected: 150 held-out visitors, too few to read; use labelled
before-and-after notes. No metric with a conversion window in a holdout.

File: library/f5/growthbook-decisions-bandits-holdouts.md

### Q8
Decision metric is average order value, per-order rows. What is wrong
and what is the fix?

Expected: A ratio metric on a different unit from the randomised one;
aggregate per visitor, use the delta-method variance, cap numerator and
denominator separately. Per-order t-test intervals are too narrow.

File: frameworks/ratio-metrics-delta-method.md

### Q9
Five users, steps A, B, C: u1 A B C, u2 B C, u3 A C, u4 C, u5 B A B C.
Closed and open counts at each step?

Expected: Closed A 3, B 2, C 2. Open A 2, B 3, C 4. Entrants 3 against 5.

File: playbooks/funnel-analysis.md

### Q10
A client caps usability testing at 15 participants. Plan?

Expected: Three rounds of 5 with a fix between each, not one round of
15; separate groups get 3 to 5 each; no rates quoted from 15.

File: playbooks/usability-tests-and-interviews.md
