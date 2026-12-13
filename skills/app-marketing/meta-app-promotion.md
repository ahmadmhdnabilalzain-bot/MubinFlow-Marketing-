# Meta app promotion

Verified: 2026-12-10.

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
  ad accounts, and 5 ad sets. [S36]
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
5. **App ads to the UAE audience**: Arabic and English versions, and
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
