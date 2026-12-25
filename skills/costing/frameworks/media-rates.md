# Media rates and reach planning (K11)

Ad spend is the client's, paid direct to the platform, and sits
outside the sheet ([apart](pass-through-lines.md)). Rates are used
only to plan what a client's own budget could buy.

## Rule
Plan from a rate with a unit: a thousand impressions (CPM), a click
(CPC) or a result. A rate that gives none is refused. The engine
(`rates-reach.ts`) works impressions or clicks at the low, planning
and high rate; keep segments and platforms apart; refuse a lapsed
quote.

## Public figures, dated (read 2026-12-11)
- Meta, UAE, median CPM about USD 10.5 over December 2025 to
  November 2026; monthly values ran from 6.7 to 17.4 [S15].
- Meta, UAE, median CPC about USD 0.71 over the same period; monthly
  0.52 to 0.98 [S16].
- Both are modelled from advertiser accounts by a vendor [S15][S16]
  (tier X) and swing a lot by month; a second page quoting a
  dirham range per thousand for Meta is unsourced and is not used. Never plan
  on one of these as a quote: use the platform's own estimate for the
  client's audience, and tag any figure `[unverified]`.

## Steps
1. Get the client's budget, platform, segment and goal.
2. Choose low, planning and high rates; planning is the median.
3. Convert USD to AED at the stated rate and date
   ([currency](currency-and-rounding.md)).
4. Work the range (fewest, planning, most) and show the working.
5. State that reach is a plan, not a promise. See the
   [media buying](../../uae-media-buying/SKILL.md) pack for ranges.

Guidance for marketers, not legal advice.

## Choosing
- Platform estimate for the client's audience: the planning rate when
  the account can read it. Public modelled medians: only to place a
  plan, tagged `[unverified]`, never a quote.
- Low, planning, high: a range of three, never one reach figure.
- Does not fit: a lapsed quote or a rate with no unit. Near
  alternative, an agency's own past CPM: better than a public median,
  used when the run log holds six months for the same segment.
