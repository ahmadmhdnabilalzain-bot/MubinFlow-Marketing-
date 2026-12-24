# Meta app promotion

Verified: 2026-12-14.

Use when planning app install or app event ads on Facebook and
Instagram. Ad policies are in [compliance](../compliance/SKILL.md).

## Structure

- Advantage+ app campaigns (formerly Automated App Ads): one campaign,
  one ad set, many ads, with machine-learning adjustments instead of
  manual ones; the page states manual and Advantage+ both allow up to
  50 creative combinations. [S35]
- Only the auction buying type is supported. [S35]
- Marketing API: from version 25.0 the old
  `SMART_APP_PROMOTION` field cannot create these campaigns; developers
  use Advantage+ audience, budget and placements with an
  `advantage_state`. [S35] A team that builds through the API must
  check its version before relying on old scripts.
- Needs ads_management and ads_read permissions. [S35]

## iOS limits (SKAdNetwork and AEM)

- Per Meta app ID, for iOS 14 and later: 9 campaigns, across up to 9
  ad accounts, and 5 ad sets. The same page also refuses a SKAdNetwork
  campaign for an app already promoted in another ad account, so plan on
  one ad account per app (read 2026-12-24). [S36]
- The promoted app must be an App Store app; the Meta Business SDK
  must be at least version 8.0 (or the partner SDK updated). [S36]
- Once an SKAdNetwork campaign is live, the promoted object and the
  attribution flag cannot be edited. [S36]
- Deferred deep linking is not available for new iOS 14 and later
  SKAdNetwork campaigns. [S36]
- Aggregated Event Measurement for app events does not support custom
  event optimisation; the help page read on 11 Dec 2026 gives no event
  count, so quote none. [S36]
- Cost-per-action billing is not available on such ad sets. [S36]

## Re-read 2026-12-14 [S14435]

The Advantage+ app campaign page (updated 2026-05-08) says a new unified
creation flow replaces the separate Manual, Shopping and app flows;
from API v25.0 the SMART_APP_PROMOTION field no longer creates these
campaigns; the app campaign takes one ad set, buying type auction
only, no special ad categories (send an empty list). The SKAdNetwork
page still gives 9 campaigns, 9 ad accounts, 5 ad sets per app ID,
SDK 8.0, locked flag after launch, no deferred deep link, and bid
strategy TARGET_COST not available with Campaign Budget Optimization.

## Decision rules

1. **Choose the events with the funnel in mind.** The setup decides
   what Meta can optimise for when a person has done several. Put the
   revenue event first only if volume supports it. [judgment]
2. **Creative is the lever.** With one ad set the targeting is
   automated, so produce 6 to 10 distinct concepts (not recuts) per
   cycle. [judgment]
3. **Split iOS and Android** into separate campaigns so a limit or a
   learning change on one does not hold the other. [judgment]
4. **Read results from the attribution partner too.** Meta reports
   inside its own window; compare to the partner's install count and
   expect a gap ([measurement](../measurement/SKILL.md)
   attribution file). [judgment]
5. **App ads to the UAE audience**: a version in each language the
   client chose (5bf), and
   Instagram Stories and Reels formats first, since that is where UAE
   attention sits ([uae-market](../uae-market/SKILL.md) media
   platforms). [judgment]

## Failure modes

- Creating a second SKAdNetwork campaign for an app already promoted
  in another ad account (not allowed). [S36]
- Choosing events wrongly after the campaign is live (flag locked).
  [S36]
- Buying installs and measuring revenue ten days later: iOS reports
  are delayed by Apple's postback timing
  ([skan-adattributionkit](skan-adattributionkit.md)).

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing
- App with an Arabic and English audience and a few strong videos:
  one Advantage+ app campaign per OS, creative split by language in
  ads. Not manual ad sets by interest, which the format removes.
- A fintech or loan app that falls under a special ad category:
  the Advantage+ app campaign cannot carry one, so use the manual
  structure and read the policy first ([compliance](../compliance/SKILL.md)).
- iOS app already promoted by another agency's ad account: stop; a
  second SKAdNetwork campaign for the same app is not allowed [S36].
- Need target cost on iOS: with Campaign Budget Optimization the
  TARGET_COST strategy is unavailable; budget at ad set level.

## Traps
- Old scripts that set SMART_APP_PROMOTION fail on API v25.0 or later.
- Changing the bundle ID while an iOS 14 campaign is live is blocked.
- Judging Meta's installs against Apple's: windows differ.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S36].
Not readable today (bot check, script-only page or empty): [S35] [S14435].
Lines resting only on them keep the earlier dated reading and are [unverified]
until the page can be read again.
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
