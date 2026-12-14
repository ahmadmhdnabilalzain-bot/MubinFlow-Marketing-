# KPIs: reach, attention and engagement

Verified: 2026-12-14. Platform definitions move; re-check the cited page
before quoting a figure to a client.

Use to define, compute and compare reach, impressions, views and every
variant of engagement rate. Other KPI files:
[traffic and conversion](kpi-traffic-conversion.md),
[cost, revenue and retention](kpi-cost-revenue-retention.md).

## Map

- Lines 24-31: why a metric name is not a definition.
- Lines 32-46: reach against impressions and views.
- Lines 47-90: each platform's definitions.
- Lines 91-116: view and attention metrics.
- Lines 117-126: what counts as engagement.
- Lines 127-162: which engagement rate.
- Lines 163-179: a worked engagement case.
- Lines 180-199: share of voice.
- Lines 200-207: what to do when figures differ.
- Lines 208-218: what usually goes wrong.

## Rule 0: a metric name is not a definition

The same word means different things on different platforms, and the
platforms change them. Always report the metric as
`<platform> <metric> (<definition used>)` the first time it appears in a
report, then the short name. Never add or compare across platforms
unless the definitions in this file match.

## Reach and impressions

- **Impressions** = times content or an ad was displayed. Not unique:
  one person can add several.
- **Reach** = unique people or accounts that saw it at least once. An
  estimate on most platforms.
- **Frequency** = impressions / reach over the same period and the
  same scope [judgment: arithmetic identity, not a platform quote].
- **Viewable impression** (IAB and MRC standard): display counts when
  at least 50 percent of pixels are in view for 1 continuous second;
  video when at least 50 percent of pixels are in view for 2 continuous
  seconds; a large display unit (242,500 pixels or more) may use 30
  percent if disclosed [S46]. A viewable impression is always also a
  valid served impression [S46].

### Platform definitions

- Google Ads impression: each time an ad appears on a results page or
  network site [S89].
- Instagram (API): `views` = times the content was played or displayed;
  it replaces the deprecated `impressions` [S7]. `reach` = unique accounts
  that saw it at least once, an estimate [S6][S7]. `accounts engaged` =
  unique accounts that interacted [S7].
- Facebook Page (API): `page_impressions` = times content from or about
  the Page entered a screen, not unique; reach exists only as approximate
  unique metrics and many Page metrics are being retired [S8].
- TikTok (ads): reach = unique accounts that saw an impression, estimated
  by sampling [S15]. Video views = times a video started playing,
  replays excluded; 2-second views and 6-second views are separate
  counts [S14]. Do not carry ad definitions to organic analytics: the
  organic definitions were not confirmable; TikTok's video-insights
  help pages returned only the help-centre shell on two reads on
  2026-12-14 [unverified].
- YouTube: a view is counted when a video starts to play; low-quality
  plays are discarded and counts can be adjusted later [S26].
  Impressions click-through rate counts only views that followed a shown
  thumbnail, so views and impressions will not reconcile [S28]. For paid
  video, a skippable in-stream view is 30 seconds or the full ad,
  whichever is first, or a click; in-feed and Shorts views need 10
  seconds [S92].
- LinkedIn: impressions are times content was displayed; sponsored
  content counts once at least 50 percent is in view for a set time
  [S18]. "Members reached" is the nearest unique measure [S24].
- X: an impression is the post appearing on a screen; repeat views by
  one person count again [S29].
- Snapchat ads: impressions = times the ad was seen; a video view =
  2 seconds watched or a click on the Top Snap [S30].
- Google Business Profile: views = unique people viewing the profile on
  Search and Maps, counted once per person per day [S31].
- Search Console: an impression = a link to the site appeared in results
  [S32]. It does not mean the user scrolled to it.

Pitfalls:
- Instagram "views" now replaces impressions; a report that compares
  last year's impressions with this year's views compares two metrics
  [S7].
- Reach summed across days or posts is not reach: summing double-counts
  people. Use the platform's period reach.
- A viewable rate below about 50 percent on display means placement
  quality is the problem, not creative [judgment].

## Attention and video

- **Reels scorecard (Instagram)**: average watch time as a share of
  reel length; like rate = likes / viewers; send rate = sends / viewers.
  Use viewers (unique accounts), not views, so replays do not inflate
  the rates; a reel's plays on the reel page exclude replays
  [S158][S159]. A 2026 survey quotes the platform head on the three
  numbers; treat as second-hand [S160]. Decision rules are in the
  social-media-manager pack, reels scorecard.

- **Video view rate** = views / impressions, with the platform's view
  threshold named (2s, 3s, 6s, 15s, 30s).
- **Hook rate** = 3-second views / impressions: does the opening stop
  the scroll. Default threshold 3 seconds; where a platform reports only
  another shortest threshold (TikTok ads: 2 seconds), use it and name it
  [judgment: practitioner convention].
- **Hold rate** = views at 15 seconds (or ThruPlay) / 3-second views
  [judgment].
- **Average watch time** and **completion rate** (views at 100 percent /
  views). YouTube defines average view duration among engaged views
  [S27].
- Compare video metrics only across the same threshold and the same
  video length band (under 15s, 15 to 30s, over 30s) [judgment].
- The concept-level reading of hook and hold is in video-production
  performance-creative.md.

## Engagement: what counts

**Engagements** = the sum of deliberate interactions with a post:
reactions or likes, comments, shares or reposts, saves, plus link clicks
on paid posts when the platform includes them. Name which are in. Meta
and other platforms define their own totals: Instagram total
interactions = likes, saves, comments, shares minus removals [S6];
LinkedIn engagements (page) = reactions + comments + saves + sends +
reposts [S24].

### The variants of engagement rate

All are engagements / base x 100. They are not interchangeable.

1. **ER by reach** = engagements / reach. Measures how engaging the
   post was to people who saw it. Best single measure of content
   quality; the agency default for organic posts.
2. **ER by impressions** = engagements / impressions. Lower than ER by
   reach when frequency exceeds 1. The platform-native definition for
   paid campaigns on LinkedIn: paid and free clicks / impressions [S17].
   LinkedIn Page engagement rate = interactions / impressions [S23].
3. **ER by followers** = engagements / followers on the post date. Used
   to compare accounts of different size. Distorted by reach that comes
   mostly from non-followers.
4. **ER by views** = engagements / video views. Common for short video;
   the TikTok-side formula is [unverified] on TikTok's own pages.
5. **Per-post-average ER** = mean of per-post ER by reach over a period
   (sum of each post's engagements / reach, divided by the number of
   posts). Weights every post equally, so one viral post cannot hide a
   weak average. Prefer it to total ER when comparing periods with
   different posting volume or when one post dominates reach.
6. **Total ER** = all engagements in the period / total reach (or
   followers) in the period, not an average of posts. It weights posts
   by reach; prefer it for the account's overall rate.

**Default for agency reporting** [judgment]:
- Organic posts: ER by reach, engagements = reactions + comments +
  shares + saves, excluding link clicks; also give saves and shares
  separately because they predict reach better than likes.
- Paid ads: ER by impressions with the platform's engagement total
  named; always beside click-through rate and cost per result.
- Competitor and creator comparison: ER by followers, because reach is
  not public.
- Always show the base used and the post count. Without them the number
  is not comparable.

### Worked example (Rimal Roastery)

A reel on Instagram: 9,600 reach, 12,400 views, 410 likes, 38 comments,
62 shares, 140 saves, followers 22,400 (fixture).
- Engagements = 410 + 38 + 62 + 140 = 650.
- ER by reach = 650 / 9,600 = 6.8 percent.
- ER by views = 650 / 12,400 = 5.2 percent.
- ER by followers = 650 / 22,400 = 2.9 percent.
The same post reads 2.9, 5.2 or 6.8 percent. State which. Frequency in
the sense of views per reached account = 12,400 / 9,600 = 1.29.

When the standard move is wrong: do not rank posts by ER alone when
reach differs by a factor of ten. A tiny reach inflates ER by luck.
Require a minimum reach (for example 500 accounts) before ranking
[judgment], and report the interval for small bases (see
[test statistics](test-statistics.md)).

## Share of voice and brand signals

- **Share of voice** = brand mentions or impressions / total in a
  defined competitor set, over a period. Name the set and the source;
  it changes when the set changes. For reading listening results, see the
  social-listening pack, reading-results.md.
- **Branded search volume** and **direct traffic** are indirect
  awareness signals; use the trend, not the level, and expect noise.
- **Follower growth** = net new followers / starting followers. Report
  net of unfollows and name the paid share. Followers are not reach.
  When it falls, compare unfollows with the promotional share of posts
  in the window before acting [judgment].
- **Weekly active followers** = accounts engaged in a week / followers.
  Instagram's insights give accounts engaged per period [S158]; one
  2026 survey outside the Gulf puts about a third as typical [S160].
  Prior only; set the client's own baseline.
- **Net promoter score** = percentage of promoters (9 to 10) minus
  percentage of detractors (0 to 6) on the 0 to 10 recommend question
  [S41]. Passives count in the base only [S41].

## When two figures disagree

Before comparing figures from two reports, follow [reconciling
reports](reconciling-reports.md): same definition, period, zone,
scope, window and counting rule first; totals of unique counts (reach,
frequency) never add up across levels. Tolerances are in the
[data-quality checklist](data-quality-checklist.md).

## Failure modes and what to check first

- Reach falls but impressions hold: frequency rose; audience is
  saturating. Check frequency by ad set.
- ER up, clicks flat: engagement bait (giveaways, "tag a friend");
  check comment text and the share of non-target-market commenters.
- Different totals in the platform app and in an API export: the API
  metric may have changed or be marked in development [S7]; use one
  source consistently and note the pull date.
- Impressions in Search Console far above clicks for a query: ranking
  low on a page with few clicks; not a visibility win [S32].

## Instagram media metrics, read again on 2026-12-14

Meta's insights reference [S14349]:
- `impressions` is deprecated for media created after 2 July 2024;
  older media still returns it. `views` (plays or displays) is the
  replacement and is marked "in development" on the page.
- `reach` is the number of unique accounts that saw the reel at
  least once, and the page says it is estimated.
- `total_views`, `total_likes` and `total_comments` include promoted
  media and, for views, Facebook; the plain `likes`, `comments` and
  `views` metrics are organic only. Mixing the two families makes a
  post look better than it was.
- Reels report skip rate in the first 3 seconds and average watch
  time; `saved` and `shares` are separate counts.

## Choosing

- Organic post review: `reach`, `views`, `saved`, `shares`; ignore
  `impressions` for new media.
- Boosted post: report organic and paid apart; use plain metrics for
  organic, the ad platform for paid.
- Reels creative test: skip rate in 3 seconds and average watch time,
  not likes.
- Month-on-month comparison across July 2024: not like for like.

## Traps

- Adding organic reach and paid reach: overlap; people are counted
  twice.
- Calling an estimated reach exact in a client report; round and say
  "estimated".
- Reading `total_views` against last year's `impressions`.
