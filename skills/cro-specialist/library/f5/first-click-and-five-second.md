# First-click and five-second tests

Our runs: the people below are blind `task-visitor` runs, a lead until
a second source agrees. We recruit no one; the head counts come from
research with people.

Verified: 2026-12-14. Re-read that day: Optimal Workshop reports task
success of 87% after a correct first click against 46% after a wrong one
in the original study, and 70% against 24% in its tree-test data [S5504];
a five-second guide gives 20 to 30 participants as a starting point for
patterns and 50 or more to measure recall, and notes that complex screens
may need ten seconds [S5505][S5506]. Optimal Workshop sells the tool, so
its figures are a vendor's.

Use before building or changing a first screen, a landing page or a
menu when no traffic exists to test, or to explain a high bounce rate.
Not a substitute for a live A/B test; these tests find confusion, not
revenue.

Decision rule: run a first-click test to see where people go first,
a five-second test to see what they remember, then fix the first screen
and re-run before any live test.

## First-click test

1. Show a screenshot or live page. Give one task ("find the price of a
   deep clean"). Record where each person clicks first.
2. Run 30 to 50 people per task [judgment]; fewer than 20 gives wide
   error. Done when each task has a click map with correct and wrong
   zones marked before the run.
3. Score: share of first clicks in the correct zone. In older studies
   the first click was right for tasks that were later completed 87
   percent of the time against 46 when wrong; tree-test data shows
   70 against 24 [S5504]. Treat a wrong first click as a task about
   half as likely to finish.
4. Start point for a pass: 70 percent or more correct on the money task
   [judgment]. Depart: a page with two valid routes; count both.
5. Compare variants between groups, never the same person twice.

Trap: a click test shows a first stab, not the live behaviour of a
distracted visitor on a phone in sun. Pair it with replay
([session replay](../../frameworks/session-replay-and-privacy.md)).

## Five-second test

1. Show the first screen for five seconds, then hide it. Ask open recall
   first: "What do you remember?" then "What is this page for?" then
   "Who is it for?" then "What would you do next?" [S5505].
2. Use 50 or more people to read recall rates with confidence
   [S5505]; for a quick read, 15 finds big misses [judgment].
3. Tag answers: purpose correct, audience correct, offer remembered,
   action named. Pass: 4 in 5 name the purpose [judgment].
4. Five seconds is a convention, not a law: busy pages need longer,
   simple ones less, and short-memory people differ [S5506]. Pick
   the time by the page's complexity and keep it the same for variants.
5. Ask in the audience's language; Arabic readers see the right-hand
   side first, so show the Arabic page, not a mirror of English.

Trap: leading questions ("Did you see the offer?"); showing a
screenshot cropped differently from the real fold on a phone. Another:
treating liking as understanding.

## Choosing

- First-click: fits a menu, a button or a layout with one clear target;
  not a page with no single target.
- Five-second: fits a landing page or hero where the point is whether
  the message lands; not for a multi-step flow.
- Both are unmoderated and cheap; for why, follow with 5
  task-visitor runs ([usability
  tests](../../playbooks/usability-tests-and-interviews.md)).
- For a live page with 5,000 or more visits per arm a month, skip them
  and run the A/B test ([test statistics](../../frameworks/test-statistics.md)).

Tools: Maze, Lyssna, Optimal Workshop paid plans: needs the owner; the
free route is a screenshot in a form plus a timer in a `task-visitor` run.
Failure modes: no pass line set before running; one language only for
a bilingual site. First check when results look random: was the task
worded with the label text?
