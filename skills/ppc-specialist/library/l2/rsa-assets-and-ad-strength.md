# Responsive search ads: assets, pinning and ad strength

Use when you write, pin, test or judge responsive search ads (RSAs),
or a client asks why strength is "Poor". Copy craft and Arabic are in
[Arabic ad copy](../../frameworks/arabic-ad-copy.md); the Search build
is in [Google Search](../../playbooks/google-search.md).

Decision rule: write 15 headlines and 4 descriptions that each stand
alone; pin only text that must show; use strength as a checklist, never
as a target to win.

Map: counts from "Counts"; pinning from "Pinning"; strength from "Ad
strength"; testing from "Testing".

## Counts

- Minimum 3 headlines and 2 descriptions; maximum 15 and 4.
- Headline 30 characters, description 90, each path field 15; a
  double-width character counts as two [S9102].
- Any asset can show in any order, so each must make sense alone and
  beside others [S9102].
- Unused headlines can serve in the space that was once only sitelinks
  ("enhanced flexibility"), within the same ad or ad group, active
  assets only, and not for sensitive verticals [S9102].

Google's best-practice page adds: give each RSA its own final URL
where the pages differ, keep at least 4 unique image assets in the
campaign, and pair RSAs with Smart Bidding and broad match [S9104]. The
same page lists countries for ads in AI Overviews (English, mobile and
desktop); the UAE was not on that list on the day read [S9104].

## Pinning

1. Pinning to headline 1 or description 1 always shows that asset;
   headline 2 is Search only (a pin there shows on Search but may not
   on Display) [S36610]; pins to headline 3 or description 2 are not
   guaranteed to show [S9102].
2. Legal or regulated text that must appear in every ad must be
   pinned [S9102]. Starting point: pin the licence line or the
   required disclaimer in one position, and nothing else.
3. Pin two or three alternatives to one position rather than one, so
   the system still tests [S9103].
4. Trap: pinning headline 1 to the brand and headline 2 to the offer
   removes most of the combinations; strength falls and so does reach.

## Ad strength

Strength is Incomplete, Poor, Average, Good or Excellent, with action
items. It does not decide whether the ad serves, and it is not used to
compute Ad Rank or Quality Score [S9103]. It judges how your assets
match your ad group's keywords, the count and variety of assets, and
sitelink sufficiency (6 or more) [S9103].

- A keyword must sit whole inside one headline to count; a keyword
  longer than 30 characters goes in a description [S9103].
- Google's averages: moving Poor to Excellent gave about 15% more
  conversions; a second RSA gave +6.6%, a third +3.7%, at similar
  cost [S9102][S9103]. Vendor figures; treat as a direction.
- Campaign-level headlines and descriptions are not in the score
  [S9157]. Text customisation counts Google's generated text equally
  [S9103].

Rule: aim for "Good" on at least two RSAs per ad group, each with a
different final URL where the pages differ [S9102]. Depart: a tiny
exact-match group with three keywords does not need 15 headlines;
cover its few terms and stop [S9103].

## Testing

Run two RSAs with different angles (price vs trust), not two copies
with one word changed. Read results at the asset level (Low, Good,
Best labels in the asset report) only after about 30 days and a few
thousand impressions [judgment]. Pair with [test sample
arithmetic](../../frameworks/test-sample-arithmetic.md).

## Own run

Own run on 2026-12-14: `scripts/check-google-assets.mjs` on a sample
set (four headlines, one description, a 35-character headline, two
sitelinks) failed with the over-limit headline, the missing second
description and the over-long path, and warned on the single pin and
the sitelink count. It checks limits, double-width counts, duplicates
and pins; it does not score ad strength, which only Google computes.

## Choosing

- 15 plus 4 unpinned: fits most Search groups with five or more
  keywords.
- One light pin: fits a regulated service with a required line
  (see [regulated ads routing](../../frameworks/regulated-ads-routing.md)).
- Heavy pinning: fits only a legal need; never a taste for old
  fixed ads.
- A separate Arabic RSA: fits when Arabic terms are in the group; do
  not mix Arabic and English headlines in one ad, because any
  combination may show.

Failure modes: keyword split across two headlines; one RSA per
group; strength raised by padding with near-duplicates, which
Google's own guidance warns against [S9103].
