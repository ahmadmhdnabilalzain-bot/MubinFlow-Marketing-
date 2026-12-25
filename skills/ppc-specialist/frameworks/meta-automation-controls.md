# Meta automation controls: Advantage+ structure and creative enhancements

Verified: 2026-12-10

Use to set up Meta campaigns under Advantage+ and to decide, per client,
which creative enhancements stay on. Do not use it for Google (see
[automation controls](automation-controls.md)) or for the concept plan
(see [Meta Andromeda](../playbooks/meta-andromeda.md)).

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting. Label and claim rules sit in the
[compliance pack](../../compliance/SKILL.md).

## Structure under Advantage+

- Meta is moving Sales, App and Leads campaigns to one automation-first
  set-up, and phasing out the legacy Advantage+ shopping and app
  campaign types [S127].
- Marketing API: from v25.0, and for every version from 19 May 2026,
  legacy shopping and app campaigns can no longer be created, duplicated
  or updated; the replacement is a normal campaign in the Advantage+
  structure [S127][S128]. Meta said v26.0 (estimated September 2026)
  would pause the remaining legacy campaigns; read the account, not this
  line, to see where each stands [S127] [judgment].
- Campaigns that used existing-customer budget caps stay editable only
  until v26.0 and need duplicating in Ads Manager, which makes a new
  campaign ID [S127]. After duplicating, update reports, UTM names and any
  script that holds the old ID.
- Product data is becoming an input to all Sales campaigns, so the system
  picks the ad format for each viewer from product data plus your
  creative [S134]. Consequence: feed quality and price match now affect
  Meta, not only Google ([PMax playbook](../playbooks/pmax-shopping.md)).
- Advantage+ audience is a suggestion that the system may exceed: give it
  suggestions, then judge by results, never by the reach you wanted
  [judgment].
- Value: use "maximise value of conversions" when order values differ;
  Meta reports 12% higher return on average for those who did [S132].
  That is Meta's figure; test it in this account [judgment]. Value rules
  raise bids for customers you know are worth more [S132].

## Creative enhancements: defaults and off-switches

Some enhancements are on by default and can be turned off at any time;
check previews before launch [S129]. The list in Meta's help includes
animation, music, overlays, video effects, background generation,
image and visual touch-ups, text generation, text improvements,
translations, subtitles, dynamic descriptions and standard labels, many
marked as using generative AI [S129]. Ads Manager labels vary by format
and placement [S129]. In the Marketing API each enhancement is a feature
inside `creative_features_spec` with `enroll_status` set to `OPT_IN` or
`OPT_OUT` [S135]; the old "standard enhancements" bundle cannot be
specified in newer API versions [unverified].

Always off: translations, text generation, background generation and
music. We add no language, picture or sound a Meta model makes (5bf,
4zm).

Turn each of the others off, and check the live ad afterwards, in
these cases [judgment]:

- Regulated claims (clinic, finance, property): text improvements,
  text generation, translations. Reason: wording changes a claim a person
  approved. Keep the approved text as uploaded.
- Arabic type or logos in the image: image touch-ups, visual touch-ups,
  background generation, overlays. Reason: cropping or re-lighting can
  cut diacritics, break letter joins or alter a logo. Check each
  placement preview in right-to-left.
- Modesty or religious-sensitivity brands, food and dates: animation,
  video effects, background generation, generated music. Reason: an
  added scene or soundtrack can break a brand rule or Ramadan tone.
- People in the image: background generation, any feature that edits
  faces or bodies. An AI-generated photorealistic human puts the AI label
  next to the ad label, not only in the menu [S131].
- Price or offer overlays: dynamic overlays and dynamic descriptions
  pull catalogue text; off unless the feed is clean and the offer valid.

Meta notes that some verticals and countries may not get every
generative feature at once, naming Financial Services and Pharma and
Health among those held back [S129]. Do not assume a feature exists for
a client in those sectors.

Check cycle: after publishing, open the live ad on each placement and log
which enhancements show. A feature that comes back on after an edit is a
fail; tell the performance lead [judgment].

## AI disclosure

- Meta labels ad images created or significantly edited with its
  generative AI features, and images edited with third-party AI tools,
  as "AI info", in the About this ad screen and sometimes next to the
  Sponsored label [S130]. Minor edits such as resizing or colour
  correction are not labelled [S130].
- Meta detects third-party AI content through industry signals such as
  provenance metadata [S131]. A client must not strip provenance data to
  avoid a label [judgment].
- Ads about social issues, elections or politics already require the
  advertiser to disclose AI-made or AI-edited image, video or audio
  [S130].
- Which label or consent a UAE ad needs is in the AI-generated content
  file of the [compliance pack](../../compliance/SKILL.md); this pack
  cites it and never restates it.

## Incremental attribution

- Meta's setting optimises toward conversions its models predict an ad
  caused; Meta says testers saw 46% more incremental conversions on
  average, a Meta figure not independently checked [S132].
- Treat it as a test: run it on one ad set against the standard setting
  and judge by a Conversion Lift or holdout result, not by in-platform
  counts, which will differ [S133] [judgment].
- Calibration: divide a lift result by the attribution result and apply
  that multiplier to later attribution results [S133]. See
  [incrementality](incrementality.md).
- Do not compare conversion counts between the two settings; compare
  business outcomes [judgment].

## Worked mini-example: Sahaab Skin Clinic

An injectables ad with approved Arabic text over a treated skin image. Turn
off text improvements, text generation, translations, visual and image
touch-ups, and background generation. Keep standard placements. Dr Reem
approves the live ad on each placement; the check is logged with date and
placement. The ad carries no outcome claim or before-and-after image, per
the healthcare file in the compliance pack.
