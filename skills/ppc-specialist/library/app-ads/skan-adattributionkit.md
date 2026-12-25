# iOS attribution: AdAttributionKit and SKAdNetwork

Verified: 2026-12-14.

Use when reading iOS install and event results from paid campaigns,
setting conversion values, or explaining delay and missing data to a
client. Partners and the wider stack are in
[attribution-partners](attribution-partners.md); consent and the ATT
prompt are in [store-review-privacy](index.md).

## What the frameworks are

- AdAttributionKit works for the App Store and alternative app
  marketplaces; SKAdNetwork works for the App Store only. Both give
  an ad network a signed, privacy-limited postback after an install or
  reengagement. [S41102][S41105][S41106]
- The participants are the ad network, the source (publisher) app or
  Safari page, and the advertised app that updates conversion values.
  [S41102][S41106]
- Apps do not need ATT permission to call these APIs. [S41102]
- Only one impression wins a conversion, from either framework; click
  beats view, then the most recent; at most six impressions are
  considered. [S41105]

## Windows and timing

- View-through ad: 24 hours to install. Click-through: 30 days to
  install. After install, 60 days to send the first conversion value
  update. After reengagement, 2 days. [S41103]
- Three conversion windows from first launch: days 0 to 2, 3 to 7, and
  8 to 35, giving up to three postbacks. [S41104]
- Postback delay after a window ends: a random 24 to 48 hours for the
  first, 24 to 144 hours for the second and third. [S41104]
- A lock call finalises a window early; the same delays then apply.
  [S41104]
- Test mode (Developer Mode) cuts delay to 5 to 10 minutes. [S41103]

## Re-read 2026-12-14 [S14432]
The windows (24 hours, 30 days, 60 days, 2 days), the three conversion
windows, the 24 to 48 and 24 to 144 hour delays and the 5 to 10
minute test delay were confirmed on Apple's pages. Added: tier 0
sends only the first postback; AdAttributionKit keeps at most 15
view-through impressions per publisher app, dropping the oldest;
conversion tags tell overlapping windows apart.

## What a postback holds

- Data depends on a crowd-anonymity tier set by Apple. Tier 3 can
  carry a fine conversion value, a 2 to 4 digit source identifier, the
  publisher app and country; Tier 1 gives a coarse value and a 2-digit
  source identifier only. [S41104]
- Fine value only in the first postback; later ones carry coarse
  values (low, medium, high). [S41104]
- Up to five networks receive one non-winning postback each; the
  winner gets one. A copy of the winning postback can go to the
  developer. [S41103]
- Reengagement postbacks come only from clicks, and are limited per
  app per month and per device per year. [S41103]

## How to use this (judgment)

1. **Plan the value map with the funnel.** Choose what the first value
   (fine, 64 levels) and coarse values mean before launch; revenue
   ranges or a six-bit set of key events are the two common
   partner patterns. [judgment]
2. **Lock the window when the answer is known**, to get results
   sooner, at the cost of later updates. [S41104]
3. **Report with a lag.** Do not judge a campaign launched on Monday
   by Wednesday's iOS numbers. First postbacks arrive about 3 to 4
   days after install. [S41104][judgment]
4. **Expect holes.** Low-volume campaigns fall into low tiers and give
   coarse data. Merge campaigns or ad groups so each has crowd
   enough. [S41104][judgment]
5. **Never promise user-level iOS attribution.** If the client's
   report shows device-level iOS paths, ask how they were obtained
   and whether the user gave tracking consent. [S41107][judgment]

## Failure modes

- Calling only the SKAdNetwork update and not the AdAttributionKit
  one for a partner that integrates both. [S41105]
- Reading the first postback as the whole story: the second and third
  cover days 3 to 35. [S41104]

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Advanced methods
1. **Value map design.** Spend the 64 fine values as bands: 0 install,
   1 to 10 registration depth, 11 to 63 revenue bands on a log scale
   in AED. Keep the coarse low, medium and high mapped to the same
   ladder so the later postbacks stay readable [judgment].
2. **Overlapping windows.** When two campaigns share an advertised
   app, tag each with a conversion tag so the update reaches the
   right postback [S14432].
3. **Reconcile with a partner.** Compare the sum of SKAN or
   AdAttributionKit installs to App Store Connect first-time
   downloads for the same window; a gap of 20 to 40 percent is
   typical for small apps and is a crowd-anonymity effect, not a
   fault [judgment].
4. **Test before spend.** Developer Mode cuts delay to 5 to 10
   minutes; run each conversion value path once before launch
   [S41103].

## Choosing
- Many small campaigns: fewer, larger ad groups to reach higher
  tiers. Not one ad group per creative.
- Need fast read: lock the first window early at the answer event;
  accept that later activity is lost.
- App also on alternative marketplaces: AdAttributionKit; SKAdNetwork
  is App Store only [S41102].
- Client wants user-level iOS paths: only with ATT consent and a
  partner that says how; otherwise say they will not exist.

## Traps
- Reading postback country data as where the person lives; it is
  the install country [S41104].
- Using SKAN-only code for a partner that expects the newer
  framework [S41105].

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S41102]
[S41105]
[S41106] [S41103] [S41104] [S14432] [S41107].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
