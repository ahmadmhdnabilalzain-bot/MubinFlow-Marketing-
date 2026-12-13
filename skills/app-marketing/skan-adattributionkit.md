# iOS attribution: AdAttributionKit and SKAdNetwork

Verified: 2026-12-10.

Use when reading iOS install and event results from paid campaigns,
setting conversion values, or explaining delay and missing data to a
client. Partners and the wider stack are in
[attribution-partners](attribution-partners.md); consent and the ATT
prompt are in [store-review-privacy](store-review-privacy.md).

## What the frameworks are

- AdAttributionKit works for the App Store and alternative app
  marketplaces; SKAdNetwork works for the App Store only. Both give
  an ad network a signed, privacy-limited postback after an install or
  reengagement. [S14][S17][S18]
- The participants are the ad network, the source (publisher) app or
  Safari page, and the advertised app that updates conversion values.
  [S14][S18]
- Apps do not need ATT permission to call these APIs. [S14]
- Only one impression wins a conversion, from either framework; click
  beats view, then the most recent; at most six impressions are
  considered. [S17]

## Windows and timing

- View-through ad: 24 hours to install. Click-through: 30 days to
  install. After install, 60 days to send the first conversion value
  update. After reengagement, 2 days. [S15]
- Three conversion windows from first launch: days 0 to 2, 3 to 7, and
  8 to 35, giving up to three postbacks. [S16]
- Postback delay after a window ends: a random 24 to 48 hours for the
  first, 24 to 144 hours for the second and third. [S16]
- A lock call finalises a window early; the same delays then apply.
  [S16]
- Test mode (Developer Mode) cuts delay to 5 to 10 minutes. [S15]

## What a postback holds

- Data depends on a crowd-anonymity tier set by Apple. Tier 3 can
  carry a fine conversion value, a 2 to 4 digit source identifier, the
  publisher app and country; Tier 1 gives a coarse value and a 2-digit
  source identifier only. [S16]
- Fine value only in the first postback; later ones carry coarse
  values (low, medium, high). [S16]
- Up to five networks receive one non-winning postback each; the
  winner gets one. A copy of the winning postback can go to the
  developer. [S15]
- Reengagement postbacks come only from clicks, and are limited per
  app per month and per device per year. [S15]

## How to use this (judgment)

1. **Plan the value map with the funnel.** Choose what the first value
   (fine, 64 levels) and coarse values mean before launch; revenue
   ranges or a six-bit set of key events are the two common
   partner patterns. [judgment]
2. **Lock the window when the answer is known**, to get results
   sooner, at the cost of later updates. [S16]
3. **Report with a lag.** Do not judge a campaign launched on Monday
   by Wednesday's iOS numbers. First postbacks arrive about 3 to 4
   days after install. [S16][judgment]
4. **Expect holes.** Low-volume campaigns fall into low tiers and give
   coarse data. Merge campaigns or ad groups so each has crowd
   enough. [S16][judgment]
5. **Never promise user-level iOS attribution.** If the client's
   report shows device-level iOS paths, ask how they were obtained
   and whether the user gave tracking consent. [S19][judgment]

## Failure modes

- Calling only the SKAdNetwork update and not the AdAttributionKit
  one for a partner that integrates both. [S17]
- Reading the first postback as the whole story: the second and third
  cover days 3 to 35. [S16]

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
