# Best time to post: from the account's own data

Verified: 2026-12-06

## When to use

Use when filling calendar slots. Do not use a published "best times"
chart as the plan; treat it as a starting hypothesis for the first two
weeks only.

## What the studies say, and their limits

- Sprout Social's 2026 study (about 307,000 profiles, late
  November 2025 to late February 2026) found the strongest times
  around 11 a.m. to 6 p.m. on Tuesdays and Wednesdays, with Sundays
  weakest, and calls its result a baseline to test against your own
  account. [S12]
- It is weighted to Sprout customers and a Monday to Friday pattern,
  so it may not fit the UAE week or Gulf audiences. [S12]

## How

1. Pull 90 days of posts from the platform's insights export or a
   tool. Done when you have at least 40 posts per platform; with fewer,
   use the starting hypothesis and flag low confidence.
2. Tag each post: weekday, hour (Gulf Standard Time), format.
3. Compute the metric that matches the job: reach per follower for
   reach posts, saves and shares per reach for trust posts, link clicks
   per reach for action posts. Use definitions in the shared
   [measurement pack](../../measurement/SKILL.md).
4. Group into three or four broad parts of the day, not many
   three-hour windows. Compare each part's median with the account
   median, and read the gap against the sample size in "How many
   posts a slot needs" below. Five posts that beat the median by 20%
   is noise, not a finding.
5. Check the follower activity screen where the platform provides one
   (Instagram's insights show when followers are active).
6. Set two main windows per platform; rotate a third on a test basis.
7. Re-run every quarter and after any big change in audience.

## UAE overlays [judgment]

- Weekday lunch break and early evening for office audiences; late
  evenings for leisure; Ramadan shifts to after iftar and late night.
- Friday late morning is quiet for B2B.
- Resident and visitor audiences differ: tourists browse in evenings.

## One more weak prior

A 2026 survey of marketers outside the Gulf names Friday, Saturday and
Sunday as best days and evenings (6 to 9 pm) as high, and its authors
tell readers to use the account's own most-active panel. [S173]
Re-map to the UAE week: the weekend is Saturday and Sunday (Friday is
a half day). Use it only as a hypothesis for the first two weeks, then
replace it with the account's own data.

## Posting for a client's own content

The [scheduling service](../playbooks/scheduling-service.md) uses
these as its starting hours (add S190, Buffer 2026, read 2026-12-13)
until the account has four weeks of its own insights.

## How many posts a slot needs (run 2026-12-14)

A simulation written for this pack: reach per post drawn from a
lognormal spread (sigma 0.5 is a steady account, 0.8 a spiky one),
one slot given a true lift, a permutation test on the difference of
medians at the 5% level, 200 runs per cell (so each figure is good to
about 4 to 7 points). [S12014] Share of runs that found the lift:

- Steady account, true lift 40%: 5 posts a slot 18%, 10 posts 38%, 20
  posts 66%, 40 posts 86%.
- Steady account, true lift 20%: 20 posts 29%, 40 posts 44%.
- Spiky account, true lift 40%: 20 posts 26%, 40 posts 47%.
- Spiky account, true lift 20%: 40 posts 20%.

Read: a slot with a 20% edge cannot be proved with a month or a
quarter of posts. Only a large edge (40% or more) on a steady account
shows inside two months. Rules that follow:

- Do not move a slot on fewer than 20 posts in each slot compared.
- With fewer, choose slots from the follower-activity screen and the
  UAE overlays, say the confidence is low, and change nothing for a
  quarter.
- If the account is spiky, remove the cause (a viral post, a boost)
  before comparing, or compare medians of weekly totals.

## Alternating-slot experiment

The way to get a clean answer faster: take one format and one pillar,
and alternate two slots on a fixed rota (A, B, A, B) for eight weeks so
weather, events and Ramadan fall on both. Do not boost either. Compare
medians with a permutation test (SciPy's `permutation_test`). [S12014]
Start: two slots, one format. Depart: a campaign week or a public
holiday week; drop that pair from both sides. Trap: putting the
better content in one slot, which tests content, not time.

## Choosing

- Under 40 posts of history: the follower-activity screen plus the UAE
  overlays, no testing. Not a window ranking: it has no power.
- 40 to 100 posts, steady account: compare three parts of the day and
  move only on a 40% gap. Not three-hour windows: too many cells.
- A new client who needs an answer in a quarter: the alternating-slot
  experiment on the main format. Not a retrospective: the confounds
  cannot be removed.
- A tool that offers "best time": use it as the starting hypothesis
  and test it. Not as a plan: its sample is not the client's audience.
- Spiky account: stop optimising time; fix the hook. Not more slots.

## Worked mini-example

Rimal Roastery, 62 posts in 90 days. Reach per follower median 4.1%.
Tuesday and Thursday 19:00 to 22:00 reels ran 5.6%, 37% above the
median on 11 posts; Sunday mornings 3.2%. Eleven posts is too few to
prove a 37% edge (about 40% power on a steady account), so the plan
keeps the evening slots as the prior and tests it: two reel slots at
19:30, one carousel at 12:30, and a Friday 21:00 slot alternated with
Thursday 19:30 for eight weeks.

## Failure modes

- Reading a one-week sample.
- Optimising time while the hook is the real problem: if all windows
  perform alike, stop optimising time.
