# Testing copy

Use when proposing variants, reading test results, or deciding whether
a copy change worked. The test design is shared with the `measurement`
pack ([measurement](../../measurement/SKILL.md)); this file holds what
is specific to words.

## Rules

1. **One variable at a time.** Variants differ on exactly one of:
   angle, opening line, proof element, offer framing, CTA, length,
   tone, or language. If two things changed, you cannot say which
   worked. Label the variable in the deliverable.
2. **State the hypothesis first**: "If the opening names the
   two-hour window instead of 'professional service', click-through
   will rise because reviews cite waiting as the worry."
3. **Choose the metric for the job**: a headline test reads
   click-through or hook retention; a page test reads conversion rate;
   an email subject test reads opens, but judge the winner by clicks
   or conversions because open data is unreliable where mail apps
   prefetch (confirm current behaviour in the `measurement` pack).
4. **Do not stop early.** Peeking at a running test and stopping when
   it looks significant inflates false positives; one explainer shows
   ten peeks turning a nominal 1 per cent into about 5 per cent real
   significance [S46]. Fix the sample size in advance from the
   baseline rate and the smallest effect worth detecting; a common
 setting is 5 per cent significance and 80 per cent power [S47].
   Choose one or two success metrics and state the hypothesis before
   starting; one variable at a time [S48]. A winner called on a few
   hundred impressions is usually noise [judgment]. Use the sample-size
   and significance rules in the `measurement` pack; where traffic is
   too small to reach them, say so and treat the result as direction
   only.
5. **Run variants at the same time.** Not one in week one and one in
   week two: seasons and paydays change behaviour.
6. **Keep a control.** The current best copy runs against the
   challenger; otherwise you test against nothing.
7. **Record and reuse.** Log the result with the variable, the
   stage and the audience; a winning angle goes into the voice guide
   or messaging framework.

## Every plan names its measures and its test plan

A copy plan, script or brief that proposes more than one version
carries these lines [judgment]; without them it is a wish.

1. **The one measure that decides**, named before launch, and one
   or two guard measures. Hook test: 3-second views over
   impressions, with hold at 15 seconds as the guard. Long video:
   click rate on the thumbnail, average view duration and
   retention by chapter. Page or ad: click-through, then
   conversion. Email: clicks, not opens.
2. **The window**: read at a fixed time, for example 72 hours after
   going live, so early and late posts compare.
3. **The floor**: under about 1,000 impressions an arm, say "too
   few to read" and carry the result as direction [judgment].
4. **The plan**: the single variable, the control, the split, the
   start and end dates, and who reads it.
5. **What each result changes**: a line saying what the team does
   if A wins, if B wins and if neither does.

## Choosing what to test first

Rank candidate tests by expected effect and ease [judgment]:

1. The offer and its framing (largest effect).
2. The opening line or hook.
3. The proof element.
4. The CTA verb and what it promises.
5. Length.
6. Punctuation, emoji, capitalisation (smallest; test last).

With budgets like these fixtures (AED 12,000 to 35,000 a month in
media), traffic is limited: test big differences, not small ones.

## Platform tooling

- Search ads: asset-level ratings in responsive search ads show which
  headlines serve; read them as a prompt, not a verdict, because
  combinations are served together (see `tools.md`).
- Social: use the platform's A/B test or split by ad set so budget is
  even; never compare two ads sitting in one ad set where delivery is
  uneven.
- Email: split the list at random; for lists under a few thousand,
  test big angles, and apply the winner to the next send, not to the
  remainder of a small send.
- Landing pages: hand the page test to the Conversion Specialist; supply the
  variants and the hypothesis.

## Worked mini-example

(We send no campaigns; this is advice for the client's own send.)
Rimal Roastery: 9,400 addresses, 6,100 with consent on record, so a
random 50/50 split gives 3,050 per arm. Control subject: "Your March
roast is here". Challenger: "Roasted Monday, at your door by Thursday".
The variable is the proof of freshness; the metric is the click rate,
run at the same hour. With the measurement pack's formula
(`test-statistics` file: n = (z_alpha/2 + z_power)^2 x [p1(1-p1) +
p2(1-p2)] / (p1 - p2)^2, 80 per cent power), and an assumed baseline
click rate of 3.0 per cent, 3,050 per arm detects a rise to about 4.4
per cent, a lift of nearly half. A smaller difference is noise: carry
the angle forward as direction rather than declaring a winner on the
first send.

## When the test cannot decide

Fix the decision rule before the send, in the plan: the smallest lift
worth acting on, and what is done if the result lands inside the noise.

- Inside the noise means "no evidence either way", not "no difference".
- Then keep the control; or ship the variant that is cheaper or safer
  if the brief says cost or risk decides. Record it as direction, not a
  winner.
- Next step, with its cost: a larger send; repeating the same variable
  on the next send; pooling only sends under equal conditions (same
  list, season, channel). Name the cost of each in time and money.
- A list too small to test is said so before the send, with the
  option of picking by the brief's rule and saying that it is a pick.

The interval and sample arithmetic are in [test statistics](
../../measurement/test-statistics.md); do not copy it here.

## The rule for the next read

Write this before the test runs, so the numbers cannot choose the
rule. Worked case: [fragrance test](../examples/fragrance-test-rule.md).

1. **Break-even, two ways.** Per click: cost per click over profit per
   order gives the order rate a click must reach. Against the fixed
   budget: the budget plus fixed costs, over profit per order, gives the
   orders needed; over the clicks the budget buys, that is the rate.
   Where the two differ, the second decides, because it carries the
   fixed costs. Say which decides and why.
2. **The interval for the lift.** Read `scripts/test-decision.mjs` with
   both arms and the break-even lift in points (break-even rate less the
   control's rate, never below zero). Done when lift and 95 per cent
   interval are written down.
3. **The rule.** Ship only if the lower bound clears break-even. Keep
   the control if the upper bound is under it. Between the two is "no
   evidence either way", and the brief's tie-break applies: cheaper,
   safer, or run longer at a stated cost.
4. **Mix effect.** A headline can change who clicks. Also read orders and
   order value by arm as revenue per click; a rule on clicks alone
   can ship the arm that brings browsers.

Done when the plan ends in a rule a stranger could apply to the next
numbers.

## When results are bad

- Test returns "no difference": the variants were too close. Test a
  different angle, not a different word.
- Winner reverses on repeat: the first result was noise or novelty.
  Re-run before changing guidance.

## What the evidence says about copy rules

- Advice such as "use a question" or "use a number" does not always
  point the right way: past-research text cues changed click-through
  in the large open headline set, but not always in the direction the
  advice predicted [S122][S123]. Treat a rule as a hypothesis, which
  is the case for one variable at a time.
- Key every ad (a code, a link, a number) and judge by cost per
  customer, not praise [judgment]. The unit of a test is the angle,
  not the word.
- Brand copy is not judged by last-click, and activation copy is not
  asked to build brand (Creative Director's `single-minded-proposition.md`).

## Failure modes

- Testing five headlines at once with budget for two.
- Reading engagement metrics on a conversion job.
- Calling a winner on opens when privacy features inflate them.
