# GA4 default channel group: the rules in full

Verified: 2026-12-14 on Google's default channel group page [S31400],
the engagement-rate page [S31401] and the collection-limits page
[S31402]. Google says the definitions "may evolve"; read the page
again before an audit.

Read when traffic lands in the wrong channel, a client asks why a
campaign is "Paid Shopping" or "Cross-network", AI-assistant or push
traffic is mislabelled, or a report is split by channel. Tagging
rules for links are in the [UTM convention](utm-convention.md) and
[naming conventions](naming-conventions.md); this file holds the
platform's own rules.

## Map

- Lines 22-48: what the dimensions mean and the rules for all.
- Lines 49-117: the manual-tagging rules, channel by channel.
- Lines 118-149: Google Ads, DV360, CM360, SA360, Merchant Center.
- Lines 150-164: engaged sessions, key event names, report dates.

## The three dimensions and the rules that apply to all

- **Default channel group** (event scope): the channel when a key
  event happens; follows the property's reporting attribution model
  (data-driven by default) [S31400].
- **Session default channel group** (session scope): the channel of
  each new session; paid and organic channels last click [S31400].
- **First user default channel group** (user scope): the channel of
  the user's first visit [S31400].
- Channel definitions are not case sensitive and cannot be edited.
  The editable one is the primary channel group; the default group
  is the fixed reference [S31400].
- A visit that matches no rule is **Unassigned**. That includes
  imported rows reported as "(unassigned imported)": offline or
  server events with no session id or no matching profile [S31400].
  Since 7 December 2026 these rows are also a classification of
  their own in Acquisition reports [S39222].
  Rows folded by cardinality limits show as "(other)" [S31400].
- Data before 15 June 2022 can show inconsistent channels between
  integrations (an Organic Shopping visit read as Organic Search);
  data from that date on is not affected. Use the source platform
  dimension to separate integrations in older periods [S31400].
- Google reviews requests to add a search, social, video or
  shopping site to its source lists at least once a year; there is
  no way to add one yourself [S31400].
- When the Google Ads ad network type is missing, the group is
  worked out from the campaign type; for traffic tagged with GBRAID
  it always uses the campaign type [S31400].

## Manual tagging (source, medium, campaign name)

"Source list" means Google's own lists of search, social, video and
shopping sites; the medium patterns are written as Google gives
them [S31400]. The paid medium pattern is
`^(.*cp.*|ppc|retargeting|paid.*)$`: any medium containing `cp`,
or equal to `ppc` or `retargeting`, or starting `paid`.

1. **Direct**: source exactly `(direct)` and medium `(not set)` or
   `(none)`.
2. **Cross-network**: the campaign name contains `cross-network`.
3. **Paid Shopping**: (source on the shopping list OR campaign name
   matches `^(.*(([^a-df-z]|^)shop|shopping).*)$`) AND the paid
   medium pattern. Both halves need the paid medium.
4. **Paid Search**: source on the search list AND the paid medium
   pattern.
5. **Paid Social**: source on the social list AND the paid medium
   pattern.
6. **Paid Video**: source on the video list AND the paid medium
   pattern.
7. **Display**: medium is `display`, `banner`, `expandable`,
   `interstitial` or `cpm`.
8. **Paid Other**: the paid medium pattern, and none of the above.
9. **Organic Shopping**: source on the shopping list OR campaign
   name matches the shop regex above.
10. **Organic Social**: source on the social list OR medium is
    `social`, `social-network`, `social-media`, `sm`, `social
    network` or `social media`.
11. **Organic Video**: source on the video list OR medium matches
    `^(.*video.*)$`.
12. **Organic Search**: source on the search list OR medium exactly
    `organic`.
13. **AI Assistant**: medium exactly `ai-assistant`; or, when the
    referrer is on Google's list of assistants, medium is set to
    `ai-assistant` and campaign to `(ai-assistant)`. The page names
    ChatGPT, Gemini, Deepseek, Copilot and Grok, and excludes
    Google's AI Overviews and AI Mode, which count as Organic Search
    [S31400].
14. **Referral**: medium is `referral`, `app` or `link`.
15. **Email**: source or medium is `email`, `e-mail`, `e_mail` or
    `e mail`.
16. **Affiliates**: medium is `affiliate`.
17. **Audio**: medium exactly `audio`.
18. **SMS**: source or medium exactly `sms`.
19. **Mobile Push Notifications**: medium ends with `push`, or
    contains `mobile` or `notification`, or source is exactly
    `firebase`.

The page lists these rules but does not say which wins when a visit
meets two; where it matters (a name with `shop` and `cross-network`,
a medium with `mobile`), test the tag in the realtime report
[S31400][unverified].

Traps that follow from the rules:
- The word `shop` or `shopping` in a campaign name makes a paid-
  medium visit Paid Shopping even for a lead-generation campaign,
  and an unpaid visit Organic Shopping. Names like `workshop`
  escape the regex because the character before `shop` must not be
  a letter from `a` to `d` or `f` to `z`; `eshop` still matches,
  as does `shop` after a hyphen or underscore [S31400][judgment on
  how the regex reads].
- `cross-network` in a name moves the visit to Cross-network
  before any paid rule is tried [S31400].
- A medium of `push` or `mobile-banner` is read as Mobile Push, not
  Display, if it meets the push rule; check the medium text for the
  words `mobile` and `notification` [S31400].
- Medium `whatsapp`, `qr`, `gbp`, `influencer`: no rule, so
  Unassigned [S31400]. Build a custom channel group for them.

## Google Ads and Google Marketing Platform traffic

For Google Ads the channel comes from source platform, ad network
type and campaign type; the network type decides most traffic and
campaign type decides Paid Shopping [S31400].
- **Paid Shopping**: source platform Google Ads and campaign type
  Shopping.
- **Paid Search**: network Google Search or Google Partners; or
  campaign type Search, Hotel or Travel.
- **Paid Video**: network YouTube; or campaign type Video.
- **Display**: network Google Display Network or Google TV; or
  campaign type Display.
- **Cross-network**: network Cross-network or Google owned
  channels; or campaign type Performance Max, App, Smart, Demand
  Gen or Local. The page says Cross-network includes Demand Gen,
  Performance Max and Smart Shopping.
- **Paid Social**: network Social; or campaign type Social.
- DV360: Display for standard, expandable and native display
  formats; Paid Video for video formats; Audio for audio; Paid
  Other for publisher-hosted, tracking and unknown formats.
- CM360 (through Floodlight): Display, Paid Video, Audio and Paid
  Other by creative format; tracking formats are Paid Other.
- SA360 non-Google engines (Bing, Yahoo, Baidu, Yandex and others)
  are Paid Search; Facebook and Twitter engine accounts are Paid
  Social.
- Merchant Center free listings (source platform "Shopping Free
  Listings") are Organic Shopping.
Consequence for a UAE client running Performance Max: its visits
are Cross-network, not Paid Search or Paid Shopping, so a channel
report that expects PMax inside Paid Search will look short
[S31400][judgment]. Report by campaign for PMax.

## Engaged sessions, key event names, other limits

- An engaged session lasts longer than 10 seconds, or has a key
  event, or has two or more page or screen views. Engagement rate
  is engaged sessions over sessions; bounce rate is the opposite
  [S31401].
- `first_visit`, `first_open` and `session_start` are excluded when
  counting engaged sessions, even if marked as key events [S31401].
  A client who marks `first_visit` as a key event sees no lift in
  engagement rate from it.
- Key event name: marking an event appends `_c`; a name over 40
  characters is not reported as a key event [S31402]. Keep key event
  names well inside 40 characters.
- Engagement rate and bounce rate are not in most reports by
  default; an Editor adds them to a detail report [S31401].
