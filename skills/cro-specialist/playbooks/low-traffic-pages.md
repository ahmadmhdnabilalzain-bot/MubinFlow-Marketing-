# Playbook: improve a page with too little traffic to test

Verified: 2026-12-14 (method file; no vendor page governs it; the Choosing
and traps sections added that day are the agency's own judgment.)

Decision rule: decline a test when the size check says more than 8
weeks of all traffic; offer bigger evidence-led changes, a near metric,
and a before-and-after block with a stated limit. Do not offer a test at
any size, and never a claim of proof. See "Under about 100 conversions
a month: decline and offer" below. Sizing: [measurement small-sample
decisions](../../measurement/small-sample-decisions.md), "Sizing".

Map: why not test and the arithmetic from "Why not test"; the offer
from "Under about 100 conversions"; steps from "Steps"; a worked case
from "Worked case".

Trigger: the sample-size check says more than 8 weeks. This is the
common case for UAE small businesses: do not skip it. Output: a
change plan with a measured before-and-after, in a `cro-audit` or a
`landing-page-spec`. Effort: 1 to 2 days.

## Why not test

At a 3% baseline a +20% change needs about 13,900 visitors per arm;
+50% about 2,500 (computed with the formula in
[test statistics](../frameworks/test-statistics.md)). A page with
2,000 visitors a month cannot detect a 20% change in under a year.
Low significance levels give quicker answers but more false winners
[S77].

## Tiny-sample arithmetic

Sessions needed per arm (alpha 0.05, power 80%, formula in
[test statistics](../frameworks/test-statistics.md)):

| Baseline | +25% | +50% | +100% (doubling) |
|---|---|---|---|
| 2.0% | 13,800 | 3,800 | 1,140 |
| 2.5% | 11,000 | 3,040 | 900 |
| 3.0% | 9,100 | 2,520 | 750 |

Worked case: 410 sessions a month and 9 enquiries is 2.2% (counted
only from the site). Doubling to 4.4% needs about 1,030 sessions an
arm, 2,060 in all, over 5 months of all traffic: no test. Four tests
at once make it worse: each arm of each test gets an eighth of the
traffic. A change in button colour is not worth a test at any size,
since its plausible effect is a few per cent of a few per cent.

Count noise: a monthly count of enquiries is a Poisson count and its
spread is about its square root, so 9 this month and 12 next is one
steady rate, not a change. The ranges and the way to read them are in
[small and noisy results](../../measurement/small-sample-decisions.md),
"Noise in counts and ratios".

Read a change per 100 sessions over blocks of 4 to 6 weeks, one change
a block, with the traffic mix recorded; keep, revert or iterate by a
rule written before the block starts (keep if the rate per 100
sessions is higher and qualified chats do not fall; revert if it falls
two blocks running; otherwise iterate). State the limit in the
report: not proof.

## Under about 100 conversions a month: decline and offer

Say it plainly to the client [judgment]: "this page cannot settle a
test in a useful time; here is what we do instead." Offer, in order:

1. One bundled change from audit evidence, not a colour or a word.
2. A near metric with a checked link to revenue (chat start, call tap).
3. A four to six week block, rule written first, traffic mix noted.
4. Five or six task-visitor runs and 20 recordings for the why.
5. A review on a fixed date; the state of the evidence in one line.

Decline in writing, with the number of weeks the check gave. A test
requested anyway by the client's signer is run only with a stated
"directional only" label and no promise of an uplift.

## Inputs

`performance-report` for traffic and conversions, `optimisation-plan`,
`landing-page-build`, `qa-report` for the page, the client's call and
chat notes.

## Steps

1. Run the sample-size check and record it. Done when the plan
   states the weeks needed and that it is out of range.
2. Choose the best available evidence instead:
   - qualitative: five to six task-visitor runs per audience group, recordings
     of 20 sessions, transcripts, a survey ([user research](user-research.md));
   - heuristic check against the [audit lenses](cro-audit.md);
   - competitor and review mining.
3. Make bigger changes, bundled, grounded in evidence: a rebuilt first
   screen, a shorter form with WhatsApp, price shown. Big changes
   give larger effects that can be seen [S77].
4. Use a nearer metric where it is linked to revenue: click to
   WhatsApp, form start, call tap. Check the link in the client's own
   data before relying on it [S77].
5. Measure before and after with controls:
   - run the "after" for at least four weeks and two full weekly
     cycles;
   - record campaign, season and price changes in both periods;
   - compare with a control: another page or the same page's
     non-changed traffic source;
   - state clearly that it is not an experiment [S78].
6. Use sequential monitoring for harm only: stop and roll back if
   the weekly rate is below the lowest of the last 8 weekly rates for
   two weeks running [judgment: two weeks avoids acting on one bad
   week].
7. Pool traffic where there is something to pool: on a site with
   several pages, change a site-wide element (header, footer, sticky
   bar) so every page contributes visitors [S77]. A one-page client
   has nothing to pool; instead use the longest practical window,
   the nearest linked micro conversion, qualitative tests, and one
   large change, and accept a directional answer.
8. Increase traffic to the page only if the economics work and the
   ppc-specialist agrees; buying traffic to reach test sample is
   rarely worth it.
9. Record the learning with its evidence grade (B or C) in the learning
   log ([roll-out](rollout-and-learning.md)).

## Decision points

- Change is cheap and well supported: just ship it.
- Change is risky (price, claim): run task-visitor checks
  and the client's named signer; ship to a share of traffic through a
  second URL used by one campaign if possible.
- Before and after shows a gain smaller than the normal week-to-week
  swing: report "no detectable change"; do not claim.

## Worked case

See [Tharwa example](../examples/low-traffic-plan-tharwa-advisory.md)
for a services page, and the [Falak example](
../examples/low-traffic-plan-falak-pottery.md) for a one-person site:
source-tagged chats, hand-counted calls, a small first-click check, two
pages recorded for two weeks, a chatbot refusal, a budget line and the
guarantee-clause reply.

## Choosing

- 100 or more conversions a month on the page: a test is possible for a
  large change; read with an interval. Does not fit: small tweaks.
- Under about 100: before and after on a bold change with the confounds
  named, or five task-visitor runs; decline a test.
- A page with traffic but no conversions: fix counting and the offer first.
- Several similar low-traffic pages: pool them as a template test across
  the set.
- A client who insists on a test: show the sample arithmetic above and the
  months it would take.

## More traps

- Reading a before and after across a season change.
- Splitting a tiny audience into four segments.

## Failure modes

- Calling a before-and-after a win without a control or season
  check.
- Running a test anyway and reading a noisy result.
- Making many small tweaks that cannot be told apart.

## What to check first

Whether traffic is split across too many near-duplicate pages;
consolidating them lifts total volume per page.
