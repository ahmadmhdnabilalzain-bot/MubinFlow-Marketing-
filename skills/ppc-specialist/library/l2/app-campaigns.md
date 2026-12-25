# Google App campaigns

Use when a client has a mobile app and wants installs or in-app
actions through Google. App store search ads are in the app ads
pack (Apple Ads, Meta app promotion); this file is Google's app
campaign settings.

Decision rule: choose the app campaign type by the action you pay for
(install, in-app action, value), then give it a volume of that action
the system can learn from.

Map: types from "Types"; assets from "Assets"; bids from "Bids and
budget"; measurement from "Measurement".

## Types

Install campaigns (for new users), in-app action and value campaigns,
and engagement campaigns for existing users; engagement campaigns
need an app with at least 50,000 installs [S9115][S9116]. Campaigns
find users across Search, Play, YouTube, Discover and partner
inventory; you cannot pick placements [S9116] [judgment on list].

## Assets

- Install campaign minimum: two headlines and one description; Google
  advises up to five each [S9115].
- Per ad group: up to 10 text, 20 image, 20 video assets, plus
  HTML5 slots for games [S9116]. Videos must be on YouTube [S9115].
- Assets must be approved; check each ad group has strength of at
  least "Good" [S9116].
- Starting point: three videos in portrait, square and landscape,
  because you do not control format. Trap: one video, which leaves
  the system one format to work with.

## Bids and budget

1. Install goals need no target bid with maximise-conversions
   style bidding; in-app action and value goals need a target
   [S9116].
2. Budget at least 50 times the bid for target cost-per-install and
   pre-registration, and at least 10 times for target CPA [S9116].
   Another page gives 10 to 15 times for in-app action; use the
   higher end for a small account [S9116].
3. Target one in-app action, not several: several make a blended
   target [S9116]. Pick an action at least 10 different users do
   every day, or choose a more common one [S9116].
4. For a value target, keep the conversion window under 30 days
   [S9116].

## Measurement

Auto-tagging is critical for app attribution [S9116]. Link the app
analytics or a mobile measurement partner (needs the owner where
paid) and pass the install and event. A campaign may keep serving to
a user until the install or the optimised action completes [S9116].
Learning: avoid edits for the first week [judgment]; see
[Google scaling rules](../../frameworks/google-scaling-rules.md).

## Choosing

- Install campaign: fits a new app with no event history; does not
  fit a retention goal.
- In-app action: fits an app with 10 or more users a day completing
  the event; does not fit a niche app with 2 purchases a week, so
  optimise a softer action (registration).
- Engagement campaign: fits an app over 50,000 installs; not a
  new launch.
- Apple search ads or Meta app ads: fit an iPhone-heavy
  audience where Google's iOS signal is thin [judgment]; read the
  ads pack's app ads files.

UAE note: Android and iPhone split, store country and Arabic store
listing matter; check the audience composition on the day, as the
figure was not shown here. Failure modes: no auto-tagging; budget
under ten times the target CPA; assets in one language only.
