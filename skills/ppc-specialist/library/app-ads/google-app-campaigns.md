# Google app campaigns

Verified: 2026-12-14.

Use when planning, building or auditing paid app promotion across
Google surfaces. Google Ads policy rules live in
[compliance](../../../compliance/SKILL.md).

## What the campaign type is

- App campaigns promote an app across Search, Google Play, YouTube,
  Discover and the Google Display Network from a few text lines, a
  bid, a budget, assets, languages and locations. [S41112]
- Three types: installs (ACi), engagement (ACe, to bring installed
  users back to an in-app action), and pre-registration (ACPre, before
  launch). Action and value goals optimise for in-app events or
  revenue. [S41112]
- The app must be live on Google Play or the App Store for ACi and
  ACe. [S41112]

## Assets

- Up to 5 headlines of 30 characters or fewer and up to 5
  descriptions of 90 characters or fewer. [S41111]
- Images .jpg or .png up to 5 MB; videos are hosted on YouTube in
  landscape, portrait or square; HTML5 playables as a .zip up to 5 MB
  and 512 files. [S41111]
- If you add no video, Google may make one from your store listing
  assets. [S41111]
- Store assets (icon, screenshots, short description) are pulled in
  automatically and appear in reporting. [S41111]
- Custom details pages (Android: a custom store listing) can be linked
  to a campaign. [S41111][S41113]
- HTML5 and playable assets: .zip up to 5 MB and 512 files, up to 20
  zips per ad group, UTF-8, responsive, an orientation meta tag
  (portrait, landscape or both), explicit end tags; sound only after
  the first tap. Billed per engagement (first interaction or click),
  and an install within 30 days of an engagement counts. Not served
  in pre-registration or engagement campaigns; AMPHTML not
  supported. [S20801]
- Images with "Download" or "Install" laid over them may be
  disapproved: seen in a search summary, not on the page read.
  [unverified]

## Re-read 2026-12-14 [S14430]
Headlines (5 x 30), descriptions (5 x 90), images 5 MB, YouTube-hosted
video and the 100-conversion learning note were read again and match.

## Learning period

Google advises waiting until a campaign reaches 100 conversions before
changing conversion settings, top assets or bids, and making a single
adjustment instead of cycling bids. [S41112]

## Decision rules

1. **Optimise for the deepest event that gives enough volume.** If the
   campaign records fewer than about 50 purchases a week, optimise
   for a shallower event (registration) and move deeper when volume
   allows. [judgment]
2. **Separate by goal and language.** One campaign for installs and
   another for in-app actions; Arabic apart from English, since cost
   and creative differ.
   [judgment]
3. **Languages.** Supply text and video in each language the client chose (5bf);
   Google mixes assets, so every combination must read well. [S41111]
4. **Creative refresh.** Replace the weakest asset by report rating
   each month; leave top assets alone during learning. [S41112][judgment]
5. **iOS in a Google campaign.** Results rely on Apple's attribution
   frameworks ([skan-adattributionkit](skan-adattributionkit.md)); do
   not compare Android and iOS install cost without that
   caveat. [judgment]

## Failure modes

- Conversion actions that count the install and the first open as
  separate wins, inflating volume.
- Editing during learning, resetting the model. [S41112]
- Pre-registration used for an app with no launch date.

## Worked mini-example (fictional)

Rimal Roastery's Android installs campaign: 5 Arabic and 5 English
headlines, 3 videos (15 seconds, portrait), a custom store listing
about subscriptions, goal "first subscription". After 100
conversions the weakest two headlines are replaced. [S41111][S41112]

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Advanced methods
1. **Bid target from payback, not from a guess.** Set the target cost
   per action at no more than the margin per customer divided by the
   share who convert later; start 20 percent above the target and
   step down, at most 15 percent once per learning period, only after
   100 conversions [judgment, from the learning rule in S41112].
2. **Asset rotation by role.** Keep a stable set of three headlines
   that carry the offer, and rotate only two slots each month, so a
   bad month is traceable to the slot changed [judgment].
3. **Value optimisation** needs a value passed from the app for each
   event; with no value passed the campaign optimises for count.
   Pass revenue in AED minor units consistently, not mixed with
   other currencies [judgment].
4. **Holdout check.** Pause the campaign in one emirate for two weeks
   and compare organic installs with a matched emirate; a small
   drop means installs were mostly captured, not created
   ([measurement](../../../measurement/SKILL.md)) [judgment].

## Choosing
- App not yet launched, audience warmed by events: pre-registration
  (ACPre), only with a launch date inside about three months.
  Not a general awareness campaign.
- Established app, lapsed users: engagement campaign (ACe) to a
  specific in-app action with a deep link ([deep-links](index.md)).
  Not install campaigns, which pay to reach people who already have it.
- New app, little data: installs on a shallow event to learn, then
  move to the deeper event at the volume rule. Not purchase from day
  one with 3 conversions a week.
- Arabic-led audience: separate campaign with Arabic assets and its
  own budget. Not one campaign with mixed languages; assets mix.

## Traps
- A conversion window or counting change in the first 100
  conversions resets learning [S41112].
- Reading install cost across Android and iOS as one number.
- Using the same video in landscape for all ad shapes; supply
  portrait and square too.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S41112]
[S41111]
[S41113] [S14430] [S20801].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
