# Auction and ad rank

Verified: 2026-12-06

Use to explain why an ad is not showing, costs more than expected, or
loses to a rival. Do not use it to promise a position: no platform
guarantees one.

## Google Search

- Ad Rank blends six things: bid; quality of ad and landing page;
  Ad Rank thresholds; auction competitiveness; search context (terms,
  location, device, time); expected impact of assets and formats
  [S15].
- A separate auction runs for every ad location, and Ad Rank is
  recalculated on every search [S15]. So the same keyword can
  cost differently at 9am and at midnight.
- Quality Score (1 to 10) is a diagnostic built from expected click
  rate, ad relevance and landing-page experience. It is not an input
  you can set; use it to find which of the three parts is weak
  [S15].

## Meta

- The ad with the highest total value wins, subject to a price floor.
  Total value combines bid, estimated action rates and ad quality
  [S1].
- Estimated action rate is the platform's guess that this person will
  take the optimisation event after seeing this ad. Engagement bait
  does not raise it [S1].
- Ad quality falls with hides, reports and low-quality traits such as
  withheld information or sensational wording [S1].
- A more relevant ad can beat a higher bid, and you are never charged
  more than your bid [S1].

- The charge event (impression, click, other) changes billing, not the
  winner; optimising for a result shows the ad to people likely to act.
  A reach goal buys people, not clicks; a click goal buys clickers, not
  buyers. Say which the client is paying for [S174][judgment].

## Decision rules

1. Low impression share with budget left: the cause is rank (bid or
   quality), not budget. Check "lost to rank" before raising budget.
2. Low impression share with budget exhausted before the day ends: the
   cause is budget. Either raise it or narrow the schedule and
   locations.
3. High cost per result with good click rate: the problem is after the
   click (landing page, offer, form). Do not lower bids.
4. High cost per result with poor click rate: the problem is the ad or
   the audience. Change creative before bids.
5. Cost per result rises with unchanged ads: look for auction
   overlap (your own campaigns competing), a rival entering, or
   seasonality. Check the auction insights report and your own
   campaign overlap first [judgment].

## Worked mini-example: Daleel Home Care

Search for "ac repair abu dhabi" shows 41% impression share, 38% lost
to rank, 21% lost to budget. Raising budget alone buys at most the
21%. The 38% needs better expected click rate: rewrite the headlines to
name the emirate and a response time, and send the click to a page that
repeats it ([message match](message-match.md)).

## Pitfalls

- Chasing Quality Score as a goal. It is a diagnostic; conversion cost
  is the goal.
- Reading auction insights as exact. Rival shares are estimates
  [judgment].
- Treating Meta's price floor as a bug: tiny budgets on narrow
  audiences may never clear it.
