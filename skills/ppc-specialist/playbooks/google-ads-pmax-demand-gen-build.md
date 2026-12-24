# Playbook: Performance Max, Demand Gen and YouTube build

Verified: 2026-12-13

## Trigger

A Google Ads build of Performance Max, Demand Gen or YouTube video for a
UAE client in the campaigns package (LEDGER 4gr). Read after
[Google Ads Search build](google-ads-build.md), which holds the
conversion set-up all three depend on, then
[PMax and Shopping](pmax-shopping.md) and
[Demand Gen and YouTube](demand-gen-youtube.md) for the steps around it.
Each setting has a Decision rule, the Default, when to Depart, and the
Trap. The client's own account and card carry the spend.

## Inputs

The plan's break-even cost per result, the conversion set-up done, a
Merchant Center feed if retail, 9:16, 1:1 and 16:9 video, copy in the
chosen languages (5bf), a customer list if consented. Property ads are
held until the permit number, and the QR code where issued, are on file
([permits](../../compliance/property-advertising-permits.md)).

## 1. Which campaign type

- Decision rule: Search first where demand exists. Performance Max when
  conversions are tracked and the client has a feed or varied assets.
  Demand Gen to create demand with video and images across YouTube,
  Discover, Gmail and Display [S4262]. YouTube video for reach or views
  [S4278].
- Default: Search plus Performance Max for a shop; Search alone for a
  service; Demand Gen only with 9:16 video and a retargeting pool.
- Depart when: under AED 3,000 a month; one type only
  ([small budget](small-budget.md)).
- Trap: Performance Max launched before Search; it fills brand demand
  and reports it as new.

## 2. Performance Max: goal, budget and learning

- Decision rule: PMax serves Search, YouTube, Display, Discover, Gmail,
  Maps and Shorts from one set of assets and goals [S4251][S4265].
- Goal: choose conversion goals first (sales, leads, calls); assign a
  value or CPA only from break-even [S4265].
- Learning: a structural change shows "Learning" for up to 7 days; ads
  keep serving [S4276].
- Default: Maximise conversions with no target; daily budget at least 10
  times the expected cost per result [judgment].
- Trap: a Target ROAS on a lead business with equal values.

## 3. Asset groups and creative

- One asset group per theme or audience; an asset can combine with any
  other in the group [S4251]. Several groups are allowed after launch
  [S4251].
- Limits: headlines 3 to 15 at 30 characters (one 15 or less); long
  headlines 1 to 5 at 90; descriptions 2 to 5 at 90; business name 25;
  two paths of 15; double-width characters count 2 [S4250].
- Images: landscape 1.91:1 at 1200 x 628 (min 600 x 314), square 1:1 at
  1200 x 1200 (min 300 x 300), portrait 4:5 at 960 x 1200; 5 MB; up to
  20 [S4250]. Keep the content in the centre 80% [S4267].
- Video: add one (the client's own or from our video models) so Google
  builds none; HD and the rules in
  [S4266]. Best practice: fill every slot, up to 15 headlines, 5
  descriptions, 20 images and 5 videos [S4252].
- Text customisation (formerly automatically created assets) can write
  headlines and images [S4251]. Default: off; it makes
  text and pictures we did not make.
- Final URL expansion can send people to other pages on the domain
  [S4251]. Default: on for a shop; off for a clinic and any page with a
  claim or price that must stay exact.
- Trap: one asset group for every product; the group has no theme.

## 4. Audience signals, search themes and brand control

- Audience signals guide, they do not limit; a customer list is the best
  signal [S4265]. A Customer Match list lapses after 540 days without 100
  members added or updated [S4272].
- Search themes carry the same priority as phrase and broad keywords; an
  identical exact keyword in a Search campaign wins over PMax [S4253].
- Brand exclusions and negative keywords stop PMax taking brand demand
  [S4265]. Default: brand exclusion on, a negative list shared with
  Search ([waste review](search-term-waste-review.md)).
- Channel prioritisation sets tiers: Google surfaces grouped, search
  partners and Display apart [S4265]. Default: leave unprioritised until
  a placement report shows waste.
- Trap: PMax with no brand exclusion; ROAS looks great, growth is nil.

## 5. Demand Gen

- Surfaces: YouTube (Shorts, in-feed, Home, watch next, Search),
  Discover, Gmail, Display; formats are image, video, carousel and
  product feed [S4262]. Choose channels; a vertical video can serve
  Shorts only [S4262].
- Lookalike segments need a seed from buyers, visitors or channel
  viewers [S4262]. Customer lists consented only.
- Bidding: value-based (max conversion value, Target ROAS) or max
  clicks [S4269]. Target ROAS needs 50 conversions in 35 days (10 in the
  last 7) in the campaign, or 100 across the account [S4256].
- Sensitive categories: YouTube inventory only, predefined audiences
  only [S4262]. A clinic or finance offer follows this.
- Default: Maximise conversions, all channels, 4 vertical videos and 4
  images, a 30-day lookalike test against a customer-list audience.
- Trap: Demand Gen judged on last-click ROAS; it creates, it rarely
  closes ([measurement](../frameworks/attribution.md)).

## 6. YouTube video

- Choose "YouTube reach, views and engagements" or no guidance; the goal
  picks the subtype and formats [S4278].
- Decision rule: video views for a story, reach for a launch; a
  conversion goal belongs in Demand Gen [judgment].
- Default: skippable in-stream and Shorts, 9:16 and 16:9 files, hook in
  the first five seconds, captions in the order's languages.
- Trap: a 90-second film with the offer at the end; most leave before.

## 7. Conversion set-up that all three share

- Use the Search playbook's set-up: primary and secondary actions
  [S4273], enhanced conversions [S4259], GCLID in every offline upload
  and the Data Manager route [S4261], consent mode where the site has a
  consent banner [S4275], basic mode until the client's lawyer
  accepts cookieless pings in writing.
- Conversion value rules weight leads by emirate or form [S4268].
- Trap: a Target ROAS before values are trusted.

## 8. Google Ads Editor

- Editor builds asset groups and ad groups offline, then uploads
  [S4263]. Imported changes wait as proposals until posted [S4264].
- Default: build paused, review proposals, post, check in the web
  account.

## 9. Naming, launch checks and the first 72 hours

- Campaign name equals `utm_campaign`
  ([naming](../../measurement/naming-conventions.md)).
- Write the build as JSON; the gate runs `node
  skills/ppc-specialist/scripts/check-platform-build.mjs build.json`.
  Fix every ERROR; justify each WARN. Performance lead reviews, then
  [pre-launch](../checklists/pre-launch.md).
- First 72 hours ([launch](launch-72h.md)): approval, delivery, tag
  firing, spend pace. No edits for 7 days.

## Advanced methods

- Brand-control triad: brand exclusion, a shared negative list and an
  exact-match brand Search campaign, so PMax sells new demand
  [S4265][S4253].
- Asset-group experiments: one theme per group, compare reports by
  group; change one asset class at a time [judgment].
- Value rules plus deeper-stage import raise lead quality [S4268][S4261].
- Seasonality adjustment for a 1 to 7 day sale on supported strategies
  [S4105].
- Failure modes: feed errors; a customer list under its threshold;
  URL expansion sending traffic to a page with no tag; assets with
  claims a clinic cannot make.

## Which approach fits (none is a default)

State why the chosen one fits this brief and why the near ones do not.

- Performance Max: fits tracked sales with a feed. Does not fit a
  clinic, a brand with no brand exclusion plan, or under AED 3,000.
- Search: fits stated demand. Does not fit a launch with no search volume.
- Demand Gen: fits 9:16 video and a lookalike seed. Does not fit
  last-click judgment or a sensitive category off YouTube.
- YouTube video views: fits a story. Does not fit a conversion goal.
- URL expansion: fits wide catalogues. Does not fit exact claims.

## Quality gate

Conversion set-up passes; every asset slot filled or reason written;
brand exclusion decided; customer list consented; checker has no ERROR.

## Output

A `campaign-build` block with each setting, its reason and the checker's
output attached. Worked case:
[shop](../library/examples/google-build-shop.md).
