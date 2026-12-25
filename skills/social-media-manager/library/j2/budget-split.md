# Budget split across organic, paid and creators

Verified: 2026-12-14

There is no rule in the pack for dividing a social budget. This file gives a
method, a starting split and the checks that move it. All amounts are in
dirhams and invented.

## When to use, and when not

Use when a client states one social budget, at each quarter and when a launch
changes the job. Do not use it for a boost on one post: the [boost
hand-off](../../playbooks/boost-handoff.md) covers that. The costing pack
prices production; this file only splits what remains.

## Method and its limit

The method is the tension between long-term brand building and
short-term activation: using short-term response metrics as the main
measure puts long-term success at risk [S7801]. No fixed ratio is
taught here, because published ratios come from other markets. The
agent sets the starting ratio as a [judgment] from the client's own UAE
data and moves it with tests: brand tracking from the marketing
strategist (awareness and consideration before and after a burst) and
lift tests or holdouts in the UAE audience (see
[proof and holdout](../../frameworks/proof-and-holdout.md)).

## The split in three buckets [judgment]

- **Organic production**: content, community time, tools. Never zero: paid and
  creators both need owned content to amplify.
- **Paid amplification**: boosts, partnership or Spark ads, always-on
  retargeting.
- **Creators**: fees, gifted product, usage rights; only where the
  client arranges creators itself (we sell none yet, 4so).

Starting splits by job (organic / paid / creators):

- Awareness for a new brand: 30 / 35 / 35.
- Leads for a service firm: 35 / 50 / 15.
- Retail or food, repeat sales: 40 / 35 / 25.
- Launch month, then fall back: 25 / 45 / 30 for the launch, then the
  always-on split for the rest of the quarter.

## Rules: rule, start, depart, trap

1. **Fix the floor first.** Start: organic at least 25 per cent. Depart: a
   brand with a large client-made content library. Trap: paying creators to
   fill a calendar the team cannot feed.
2. **Hold back 10 per cent.** Release it at week 6 to the bucket with the
   lowest cost per primary result. Trap: releasing on week 2 noise.
3. **Creators are a fee plus a paid-use line.** Budget the usage rights and
   the ad spend behind a creator's post as one item; a post nobody amplifies
   often misses its purpose.
4. **Re-split quarterly, not weekly.** Depart for a crisis or a cancelled
   event. Trap: chasing the last seven days.
5. **Compare on one measure.** Cost per primary result from the [KPI
   tree](kpi-tree.md); never views per dirham across buckets.

## Worked split (invented)

A Dubai fitness studio, AED 60,000 for a quarter, job: 120 trial bookings.
Start 35 / 45 / 20 gives 21,000 organic, 27,000 paid, 12,000 creators; 6,000
held back out of the paid and creators lines. At week 6 trials cost AED 310
from paid and AED 420 from creators, so the hold-back goes to paid. The script
`scripts/creator-roi.mjs split` checks the shares sum to 100.

## Choosing

- **Paid-heavy** fits leads with a landing page we control; not a brand with
  no proof or reviews yet, where paid reaches a cold audience that does not
  convert.
- **Creator-heavy** fits trust-led categories (food, family, health services
  within the rules); not a regulated claim.
- **Organic-heavy** fits a brand with a strong community and small funds; not
  a launch with a date.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Shares sum to 100; organic floor stated; hold-back dated; each bucket has a
result measure; the split is on the quarter plan.
