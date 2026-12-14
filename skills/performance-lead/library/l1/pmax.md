# Performance Max: what to control, what to read, when not to

Verified: 2026-12-14. Read when a specialist asks to launch or scale
Performance Max (PMax), when PMax and Search overlap, or when the
client asks "where did the money go". The accept-or-constrain
decision is in [automation governance][rauto] in the pack; this
file is the mechanics.

## What it is

One goal-based campaign that serves across Google inventory from the
assets, feed and bidding goal you give it, bidding with Smart Bidding
on conversion probability [S9001]. You steer it with: conversion
goals and values, creative assets, audience signals (a hint that
speeds learning, not a targeting fence), and exclusions [S9001].

## The controls, with a rule each

1. Asset groups. A group is a set of assets around one theme or
   audience [S9001]. Rule: one group per product line or audience
   with its own creative and its own landing page; never one group
   for the whole catalogue [judgment]. Trap: ten near-identical groups that
   split learning.
2. Search themes and keywordless targeting guide the system toward
   search intent; a search theme carries the same priority as a
   phrase or broad keyword [S9001]. Rule: add themes only for
   intent you can name; do not paste the Search keyword list.
3. Brand exclusions and negative keywords block unwanted queries and
   keep PMax off your own brand terms [S9001]. Rule: on day one,
   exclude brand if Search already serves it; otherwise PMax claims
   cheap brand conversions and the report flatters.
4. Priority against Search: when a query hits an exact match keyword
   in Search, that Search campaign is prioritised over PMax [S9001].
   Use this: keep proven exact terms in Search.
5. Channel prioritisation: Google surfaces (Search, YouTube, Maps,
   Gmail, Discover) form "Google channels"; the Search partner
   network and the Display network can take their own priority tier
   and an optional daily budget [S9001]. Rule: if a client needs
   Display kept small, set that tier's budget rather than hoping.
6. Final URL expansion lets Google swap your landing page and write
   a dynamic headline; you stay responsible for the accuracy of what
   it shows [S9001]. Departure: turn it off for a regulated claim,
   a price promise or any page that must stay as approved. Text
   customisation and auto-generated video are separate switches
   [S9001]; off for the same reasons.
7. Budget: the review page offers Low, Medium and High daily
   budget suggestions with a forecast; the low one is the minimum
   Google recommends [S9001]. Rule: a budget under the low
   suggestion is a test of the budget, not of PMax.

## Reading it

Use asset group reporting and the Insights page with its
combinations report [S9000][S9001] to see which assets win. Channel
level reporting is thin: so judge PMax by the account total (blended
results with and without it, see
[blended vs platform](../../frameworks/blended-vs-platform.md)), by the
new-customer share where the account can report it, and by a lift
or holdout where the budget justifies one. Trap: crediting PMax with
conversions that brand Search would have won.

## Choosing

- Shop with a clean feed, 30+ sales a month, values tracked. Fits: PMax with
  feed, brand excluded, asset group per line. Does not fit: Search-only. Near
  alternative: Standard Shopping: more control, less reach; use when the client
  wants it.
- Lead-gen clinic, forms only, 15 leads a month. Fits: Search first. Does not
  fit: PMax. Near alternative: PMax with lead value: needs offline import so it
  can tell good leads from spam.
- Real estate with long cycle and a sales team. Fits: Search plus offline
  import, then PMax test. Does not fit: PMax on form-fills. Near alternative:
  Demand Gen: reach, no intent proof.
- Regulated claims (health, finance). Fits: Search with approved ads. Does not
  fit: PMax with URL expansion and text customisation. Near alternative: PMax
  with both off: allowed, still weak creative control.
- Peak-season shop, tight cap on Display. Fits: PMax with channel tiers set.
  Does not fit: PMax at defaults. Near alternative: Shopping plus Search: pick
  when reporting by channel matters more than volume.

State the reason for the nearest alternative being worse for this
brief; if you cannot, the choice is a habit.

## Departure and trap in short

Depart from PMax when volume is below what a learner needs
(see the volume figures in the governance file), when claims need
control, or when the client must see where spend went. The trap is
the first month: budget cuts and asset swaps restart learning; one
change a week, logged.

[rauto]: ../../frameworks/automation-governance.md
