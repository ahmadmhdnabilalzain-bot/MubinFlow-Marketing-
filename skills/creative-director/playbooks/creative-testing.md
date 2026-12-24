# Playbook: plan creative testing and read the result

Verified: 2026-12-06

## Trigger

A campaign with paid media, two or more credible creative routes, or
declining performance that suggests fatigue. Run with the performance
lead.

## Inputs

`creative-direction`, `paid-media-plan` or `optimisation-plan`
(performance team), the metric chain, the budget. For statistics, see
[measurement](../../measurement/SKILL.md).

## Steps

1. **Write the hypothesis.** "If we [change], then [metric] changes
   because [reason]." Meta advises choosing a hypothesis before the
   test [S16]. Done when the change is one variable.
2. **Choose the variable,** one per test: hook, proof, offer, format,
   or language [S43]. Never test a new idea against an old execution
   and call it a hook test.
3. **Fix the brand assets.** Logo, colour, voice and signature device
   stay constant across variants so the test never erodes distinctive
   assets ([distinctive assets](../frameworks/distinctive-assets.md)).
4. **Choose the metric** that matches the objective: bookings per
   dirham for conversion, recall or branded search for fame. CTR alone
   rewards clickbait and is a short-term proxy; brand-building work
   pays back slowly [S11]. Done when the primary metric is written
   before launch.
5. **Set the design.** Same budget per variant [S16]; 2 to 5 variants;
   run for at least a full cycle of the buying week, with test spend
   capped at about a fifth of the budget [S44]. Confirm the
   platform's current test tool limits in its help centre. Fix the
   sample size and the stop date in the test plan with the sample-size
   method in the test statistics file of the
   [measurement](../../measurement/SKILL.md) pack, and do not call the
   test before that date. A test that cannot reach the size is
   reported as "no difference", never as a winner.
6. **Pre-agree the decision rule:** the winner needs a stated margin on
   the primary metric and no loss on the guardrails: purchase quality
   (for a store, the cash-on-delivery or prepaid share and refusal
   rate per variant; for leads, the qualified share), brand safety and
   complaint rate. A variant that wins on cost per order but pulls
   more cash-on-delivery orders is judged on cost per delivered,
   paid order.
7. **Run.** No mid-test edits. Done when the planned run is complete.
8. **Read** by the primary metric first, then guardrails, then by
   language and placement. A result under the margin is "no
   difference": keep the creative the brand prefers.
9. **Decide and document:** scale, iterate, or stop; add the learning
   to the creative learnings log.
10. **Plan the refresh** before fatigue: platform guidance suggests
    rotating in new creative when performance declines steadily [S15].

## Decision points

- A winner by CTR that loses on bookings: the booking metric rules.
- A winner that breaks a brand rule: do not scale; revise to fit the
  rule and retest.
- Small budget (under about AED 10,000 a month): test one variable
  every two to three weeks, sequentially, not in parallel
  [judgment].
- A brand film cannot be tested for sales in weeks; use a holdout or
  brand lift study with the analyst.

## Format-first ladder

When a client has no proven angle, test in this order [judgment]:

1. **Format.** Run cheap statics and memes from the
   [format library](../frameworks/ad-format-library.md) to find which
   angle gets a response. Two to four formats, one angle each.
2. **Angle.** Take the best format and vary the reason to buy. One
   problem, several angles; several formats for the best angle.
3. **Execution.** Only then polish: casting, light, edit, Arabic
   type. Polishing before the angle is known wastes the production.

Read format tests by the objective metric, not by clicks. Why vary
formats at all: Meta advises a mixed-format strategy [S77]. Many
near-identical ads give the system little to choose between; give it
distinct concepts, not recuts [judgment].

## Using emotion-based testing tools

Vendor testing tools score emotional response and claim to predict
long-term effects. Those are vendor claims [S42]; use them as a
screening step for hero film, not a verdict.

## Testing with no baseline

A market with no history (a new country, a new product, an account
with no brand-lift data) has nothing to compare against. Do not
invent one, and do not claim lift.

1. **State the gap.** "No baseline for this product; no lift claimed."
2. **Build a holdout now.** Choose a share of the audience or of the
   regions to receive no campaign, set before launch, with the same
   mix as the exposed group. Done when the holdout is written down
   with its size and how it was drawn.
3. **Or a geo split.** Pair regions that behaved alike before launch,
   expose half, hold half; keep the pairing in the plan. Platforms
   offer conversion-lift and geo tools; confirm the current limits
   in their own help pages before relying on them.
4. **Read the difference between the groups,** not the exposed
   group's trend. With too little volume, report "no difference
   detected", never a winner.
5. **Until a baseline exists,** judge by process metrics (hook rate,
   completion, branded search) and label them as such.

## Refreshing stale research

Research that is more than a year old (say 14 months for a panel) is
a lead, not a baseline. Do not rerun everything: ask three questions
again, in the audience's own words: who is the audience now,
what changed in the category, what do they say about the brand
unprompted. A small refresh (a short panel, social listening, own
sales data by month) is enough to confirm or move the old finding.
Date every number you use, and state the age of the source beside it.
Baselines come from the client's own data wherever it exists.

## Quality gate

One variable, a written decision rule, brand assets fixed, a primary
metric tied to the objective.

## Output

A test plan and a result note linked from `creative-direction`.

The production side of batches and the concept matrix is in
video-production `performance-creative.md`.

## Failure modes

- Many variables at once. Detect: cannot name the cause.
- Declaring a winner too early. Detect: stopped before the planned
  run.
- Optimising every asset toward the same generic hook. Detect: the
  last ten ads look alike; restore the brand idea.

## Effort

Half a day to plan; a short read-out each cycle.

## Choosing

- Platform split test (Meta A/B, Experiments): fits paid social with two
  or more routes and enough budget for a result [S16][S43]. Near
  alternative, a pre-test panel: why not for cheap reversible work;
  see pre-testing for the large spend.
- Meta's creative testing tool: fits many creatives in one campaign
  [S44]; read the platform's own limits first.
- Emotion-based testing (System1 style): fits a large film spend, as an
  input to the director's call [S42][S52].
- Testing with no baseline: fits a new client; the first test sets the
  baseline and names the minimum run time.
- Format-first ladder: test the format before the line; a format effect
  is larger and cheaper to find.
- No test: fits a signed idea in a short window.

## What the sources add, read 14 Dec 2026

- PACT principles say a test needs measures tied to the objective and an
  agreement on how results will be used before the run [S15240].
- Automated copy tests use a Z-test to decide whether a variant beats
  the baseline [S15240]; check the platform's own significance rule.
- Meta's own help page: a test splits the audience so nobody sees
  both versions, starts from a stated hypothesis, and informal
  on-and-off testing of ad sets is advised against as unreliable
  [S17300] (read 14 Dec 2026).
- Creative is the largest single driver of sales lift in the Nielsen
  reading [S13][S41]; testing is worth its cost on big spends.

## More traps

- Stopping a test at the first lead.
- Changing two variables at once.
- A winner picked on clicks when the objective was sales.

## Script tests: order, structure and names, read 2026-12-21

For a spoken ad or video. The writing side is the Copywriter's
`ad-script-craft.md`, copywriter.

- **Test one piece at a time, in this order**: persona, angle, offer,
  format. Change one and hold the rest [G][Z].
- **Hooks first, as organic trial reels**, before paid money; then take
  the stronger hook and test the next variable [G].
- **In a controlled A/B test, one concept per ad set, three or more
  ads** in it, so the platform has a fair field to choose from [G].
  Outside a test, run several concepts together.
- **Three intros on one body**: H1 to H3 with the offer, the audience,
  the proof, the ask and the page held the same [G][Z].
- **One name scheme** for takes and ads: V for a new cut, H for a hook
  change, C for a body change, for example `cafe-reel-V1-H2-C1` [G].
- **A change to a live ad is a new ad.** Never delete a loser; its
  numbers are the record. Pause, do not delete [G].
- **Refresh a tired ad** with new hooks, a new format or small changes,
  not a new budget [G].
- **Judge on a question**, not on a pile: write the hypothesis, the
  variants and what you will do, before the result [N].
- Reading the result: the analyst's [test reading][ctr] holds the
  order, hook rate, hold rate and the turn-off rule.
- Sources: `[G]` owner-supplied guide, 2026-12-21; `[Z]`
  https://zeely.ai/blog/how-to-write-ad-scripts-that-convert/; `[N]`
  https://anubhavbhatt.com/blog/how-to-write-an-ad-script/

[ctr]: ../../marketing-analyst/frameworks/creative-test-reading.md
