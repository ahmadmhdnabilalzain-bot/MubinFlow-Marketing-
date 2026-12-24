# TikTok, Snapchat, LinkedIn, Microsoft and Apple: levers and fit

Verified: 2026-12-14. Read when a brief asks for a channel beyond
Google and Meta, or a specialist wants to add one. Builds sit in the
ppc-specialist pack (`tiktok-campaign-build`, `snapchat-campaign-build`,
`linkedin`; named, not repeated); limits and formats sit in platform
specs. This file is the lead's view: objective, bidding, budget floor,
and when not to.

Exact list, form, budget, event-ID and Spark rules for LinkedIn and
TikTok: [in depth](linkedin-tiktok-in-depth.md).

## TikTok [S9011]

Two strategies: Maximum Results (spend-based, most conversions inside
the budget) and Target Cost per Result (goal-based, holds the cost
near your target) [S9011].
- Maximum Results: daily budget of 10 times the average daily CPA of
  the past 7 days to pass learning; after learning, raise budget by
  at most 20 per cent, not more than once in 7 days (our rule; the
  page's own wording is at least 20) [judgment]; to cap cost while scaling,
  switch to Target Cost per Result (hybrid) [S9011].
- Target Cost per Result: budget at least 10 times the bid; if
  budget use is low, raise the bid by at most 15 per cent once a
  learning period (our rule) [judgment]; do not
  cut the bid at once when results miss, since that drops spend
  sharply [S9011].
Learning volume: the pack holds TikTok's own figure (about 25
results or 7 days) in [automation governance][gov] [S4005].
Depart: sales-led, high-ticket lead work where the TikTok audience
does not buy; test with a small budget and a lead-quality read.
Trap: judging a TikTok test by last-click sales when its job was
reach to a younger audience; see attribution in the G1 library.

## Snapchat

Not read in this session (Snap's help centre did not load as text).
Rule: apply the same method as for any auction platform: verify the
conversion event with the pixel and the conversions API with a shared
event ID (client-onboarding pack, `setup-other-platforms`), start
with an automatic bid, and set the budget so a week gives enough
results for learning (the check runs on your text). Get the UAE minimum budgets
and objectives from the Snap account on the day [judgment].

## LinkedIn [S9012][S9013]

Three strategies: maximum delivery (machine bidding to use the whole
budget, charged per impression, no bid or cap to set); cost cap (a
target cost per key result, an average the system tries to stay
under, offered for brand awareness, website visits, engagement,
video views and lead generation); manual (you set the bid; every
objective) [S9012][S9013]. A new maximum-delivery ad set enters
learning [S9013].
- Choose cost cap for leads when cost control matters; the page
  itself states it allows cost control for leads [S9012].
- Maximum delivery for reach and a first read of the audience.
- Manual only where the channel agent checks bids daily.
Depart: audiences below a few thousand people exhaust at any
strategy [judgment]; combine with Search for the same buyers.
Trap: comparing LinkedIn cost per lead with Meta's; the lead's job
title is the value (see [lead quality][lq] in the pack).

## Microsoft Advertising and Apple Ads

Neither platform's help pages loaded as readable text in this
session (not read). Method [judgment]:
- Microsoft: treat as a Search extension for desktop, work-hour and
  older audiences; import the Google Search campaigns, then re-check
  match types, negatives, location and conversion goals one by one,
  because import copies settings, not outcomes. Needs the client's own
  account, opened by them.
- Apple search ads: for app installs only; keyword intent, brand
  versus generic split, and a brand-protect campaign. Judge by cost
  per install and by the post-install event, not taps.
Get volumes and UAE availability from the platform's own tool on the
day; do not quote them.

## Choosing

- Cafe chain, young audience, reach plus offers. Fits: TikTok Maximum Results
  then Target Cost. Does not fit: LinkedIn. Near alternative: Snapchat: test
  second, same method.
- B2B software, buyers with job titles. Fits: LinkedIn cost cap on lead forms.
  Does not fit: TikTok conversion campaigns. Near alternative: Google Search:
  capture intent first; LinkedIn after.
- Fintech app install. Fits: Apple Ads for iOS plus Google App. Does not fit:
  Display reach. Near alternative: Meta app ads: add once install cost is
  known.
- Professional services, desktop buyers. Fits: Microsoft import of the Google
  Search set. Does not fit: Standalone new build. Near alternative: Skip: if
  the Google budget is under AED 100 a day.
- Premium retail, new brand, AED 80 a day. Fits: One channel only. Does not
  fit: Three channels at AED 27 each. Near alternative: Split: each learner
  starves.

Write the reason for the nearest option rejected. Never add a
channel to look complete.

[gov]: ../../frameworks/automation-governance.md
[lq]: ../../playbooks/lead-quality-loop.md
