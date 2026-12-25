# Test platforms: what to set and what to ask, tool by tool

Verified: 2026-12-14 (vendor pages read that day; see "What was read").
Read before choosing, setting up or auditing a test tool for a client.
Delivery routes and flicker sit in [test engineering][eng]; GrowthBook
set-up in [GrowthBook][gb]; the statistics a tool must show in
[platform statistics][ps]. This file is the reference: what each class
of tool offers, the vendor's own settings that decide whether a test is
sound, and what could not be read. All paid tools are "needs the owner".

## What was read, and what was not

Read that day, by rendering the vendor's own help pages in a browser:
Optimizely Web Experimentation (snippet, non-blocking, performance,
traffic allocation, cookies, Stats Engine overview) [S13500] to
[S13505]; VWO, now documented as Wingify (SmartStats configuration,
SmartCode, consent, duration calculator, bandit) [S13506] to [S13511];
Convert (statistical methods, sample ratio, head block, bandit, A/A,
site and CSP set-up) [S13512] to [S13517]; Webflow Optimize product
page [S13519]. Earlier readings, kept: GrowthBook, Statsig, PostHog
[S11300] to [S11303]; the Webflow product page [S11310], the Convert
help-centre topic list [S11311] and the Wingify knowledge-base home
[S11312], which named the topics now read in full.

Not read or only the front door:
- Unbounce: its help and documentation hosts (help, documentation,
  www) returned 403 behind a bot check on every try that day. Nothing here
  is claimed for Unbounce settings; open its page on the day.
- Webflow help centre: 403 behind a bot check. Only the product page
  was read, so no Webflow statistics or targeting setting is given.
- AB Tasty: its support address now serves the Wingify documentation
  home [S13518] (the same site as VWO). Its tag and flicker pages were
  not found separately; treat AB Tasty settings as unread and ask.
- Optimizely Stats Engine articles beyond the overview page; Convert's
  CSP and body-hiding articles (only their titles and the site-set-up
  article).

## By class

- Feature-flag and product experimentation (Statsig, PostHog,
  GrowthBook): an experiment measures whether a change moved a metric,
  while a feature gate rolls out without measuring lift [S11302].
  Layers keep two tests from overlapping on the same users and
  holdouts keep a group out of every change [S11302][S11303]. PostHog
  runs Bayesian or frequentist statistics, has CUPED and a running-time
  and sample-size tool [S11303]. GrowthBook offers no correction,
  Holm-Bonferroni or Benjamini-Hochberg for many metrics [S11300], and
  its sequential option works only in its frequentist engine [S11301].
  Fits: logic, price, checkout, app and server changes. Does not fit:
  a marketer who cannot edit code and needs a visual editor.
- Visual client-side testers (Optimizely, VWO/Wingify, AB Tasty,
  Convert): edit the page in the browser; one script in the head
  applies the variation. Fits: text, style, layout on a stable page.
  Does not fit: price logic, server-rendered personalisation.
- Website builders (Webflow Optimize): A/B tests, personalisation and
  AI-allocated variants, and it can run on sites not built in Webflow
  [S13519]. Fits: a marketing site on Webflow. Does not fit: a test
  that needs a statistics read you control: AI allocation moves
  traffic during the test and weakens a clean read.

## Optimizely Web Experimentation

Settings and rules from the vendor's pages:

- **Snippet place**: First script in the head, after charset, meta and CSS;
  place before analytics and heatmap code [S13500][S13502]. Why: Late placement
  lets the original paint first: flash.
- **Delivery**: In the server response, not through a tag manager or client
  script; self-host; synchronous [S13502]. Why: A tag manager delays it; async
  raises flashing.
- **Hints**: `preload` the snippet and `preconnect` to the event host [S13502]
  Why: Faster synchronous load.
- **One snippet**: Never use more than one on a site; never edit it [S13500]
  Why: Two copies double-bucket visitors.
- **Projects**: Separate projects for dev and production, and for different
  domains [S13500]. Why: Test data must not mix.
- **Non-blocking**: `defer` or `async` is "a last resort"; breaks pageview and
  bounce metrics, then needs a mask [S13501]. Why: Speed bought with a worse
  read.
- **Traffic**: Default 100% of eligible visitors, even split; do not change a
  live test [S13503]. Why: A change after launch skews the read.
- **Stop vs 0%**: Stopping a variation removes its visitors from the test; 0%
  only stops new visitors [S13503]. Why: Different effect on the sample.
- **Cookies**: First-party cookies; visitor id lasts six months; script-set
  cookies capped at seven days in Safari's tracking prevention [S13505]. Why:
  Returning visitors re-bucket on Safari.
- **Statistics**: Stats Engine lets you read results while running, whatever
  the sample size, goals or variations [S13504]. Why: Still plan size; "can
  peek" is not "can stop on a whim".

Trap: the vendor says a masking rule (hide the page part, release after
the variation is applied) is needed whenever the snippet is not
synchronous and the change is above the fold [S13501]. Cap the mask
(2 to 3 seconds is the usual order [judgment]) so a failed script shows
the original, never a blank page.

## VWO (documented as Wingify)

The vendor's help site is now `help.wingify.com` and the product is
named Wingify [S13506][S13512]. Older articles say "VWO".

- **SmartCode type**: Async by default; sync is chosen under website settings
  [S13507][S13508]. Why: Sync controls order and flashing, async protects load.
- **Async timeouts**: `settings_tolerance` and, in 2.2 and earlier,
  `library_tolerance`; if the library is late the control shows [S13508]. Why:
  A slow network means fewer exposed visitors: check the ratio.
- **Cookie names**: Allow-list `_wingify*` (accounts made on or after 14 June
  2026) or `_vwo*` and `*_vis_*` (before) [S13509]. Why: A consent tool that
  blocks them breaks bucketing.
- **Consent**: Detects consent status; can block fully, or partly, with a
  detection timeout; "pending" counts from page load until the visitor answers
  [S13509]. Why: Decide in writing what pending does.
- **Testing approach**: Sequential (look early) or Fixed Horizon (read once)
  [S13506]. Why: Match to how the team reads.
- **Correction**: None (default), Bonferroni or Sidak across variations
  [S13506]. Why: Default is none: set it for 3 or more variations.
- **ROPE**: A range of uplifts treated as no difference; lets weak variations
  stop early [S13506]. Why: Needed for non-inferiority.
- **MDE, FPR, power**: Together fix the sample; a 5% false positive rate means
  a call at 97.5% probability because it is split in two [S13506]. Why: Not
  "95% means 95%".
- **Duration tool**: Bayesian; waits for 100 visitors or four hours, and 10
  conversions on the base, before it uses real data; significance can be set
  at 80% against 95% default [S13510]. Why: Do not plan from a first-day rate.
- **Bandit**: Epsilon-greedy weights learned per variation [S13511]. Why:
  Traffic moves: read with care.

Note: SmartStats settings apply to accounts and campaigns not on the
newer Data Platform; newer campaigns use a different report engine
[S13506]. Ask which one the client's account runs before quoting.

## Convert

- **Code place**: In the head of every page, for faster switch and truer
  counts [S13514]. Why: Same rule as above.
- **Page set-up**: Add Convert's sources to the existing CSP (script, connect,
  img, style), never replace it; test in the console [S13517]. Why: A replaced
  CSP breaks other tools.
- **Stats type**: Frequentist (t-tests since 13 Oct 2023), Bayesian, or
  Sequential under Frequentist [S13512]. Why: Plan-dependent: Bayesian and
  Sequential need Pro or above.
- **Confidence**: 95% usual; 99% for critical tests [S13512]. Why: Set in the
  plan.
- **Test type**: Two-tailed on new projects; one-tailed only if the direction
  was fixed beforehand and a loss would not change the call [S13512]. Why:
  Direction chosen after the data doubles false positives.
- **Presets**: Standard: 95%, power 80%, one-tailed automatic, Sidak.
  Mission-critical: 99%, power 99%, two-tailed, Sidak. Both turn the bandit
  off [S13512]. Why: Standard is one-tailed: check it.
- **Correction**: None, Bonferroni, Sidak; covers variations within one goal,
  not several goals or repeated looks [S13512]. Why: Many goals still need your
  own plan.
- **Power mode**: Dynamic: no estimate for the first 5,000 visitors per
  variation, then the minimum detectable effect locks from observed lift;
  Fixed: you set it [S13512]. Why: Early lift locks a generous effect: set a
  minimum run time.
- **Sequential**: Confidence sequences; tuning value 5,000 visitors
  recommended, lowest 100; always two-sided; a result can lose significance as
  data comes [S13512]. Why: Fast reads, weaker per-look comfort.
- **Bayesian**: "Chance to win" with a 95% default threshold [S13512]. Why: Not
  a lift estimate: read the interval.
- **Bandit**: Thompson sampling (default), epsilon-greedy, UCB [S13515]. Why:
  Thompson suits most; UCB explores more early.
- **Sample ratio**: Chi-square test, flags at 99% confidence; enable under
  Project Configuration, More Settings; even large firms see 6 to 10% of tests
  flagged [S13513]. Why: Turn it on for every client.
- **A/A test**: Original against a copy; expect no winner; a winner means
  check set-up, though chance can still give one [S13516]. Why: Run once per
  new site or tool.

## Settings every client-side tool must pass (rule)

1. Anti-flicker: how the original is hidden, how long, and what
   happens on a slow network (the cap and the fallback).
2. Targeting: by URL, device, language (Arabic and English pages
   separately), traffic source; exclude staff and bots.
3. Allocation: fixed split for a read; adaptive only by choice and
   written down. Presets that turn the bandit off are the safe start.
4. Goals: primary metric defined on the client's own event, with the
   same definition as in the analytics tool ([conversion
   counting][cc]).
5. Statistics: which engine (fixed, sequential, Bayesian), what the
   "winner" threshold means (a 5% false positive rate set to 97.5% in
   one tool, 95% in another), whether intervals are shown, whether a
   correction applies and to what.
6. Consent: whether the tool sets storage before consent and how it
   reads the consent state ([consent branches](consent-and-test-branches.md));
   which cookie names the consent tool must allow.
7. Single-page apps and caching: whether variants survive route changes
   and CDN caching.
8. Exports: raw per-visitor data so the sample-ratio check can run
   ([sample ratio][srm]); or the tool's own sample-ratio flag turned on.
9. Data location: not shown on any page read today. Ask the vendor in
   writing where visitor data is stored before a client signs.

## Traps

- Trusting a tool's "95 per cent chance to win" without the plan's
  size; two tools on one page; a tool script loaded late that causes
  flicker and a lower score on speed ([page speed][ps2]).
- A preset that quietly sets one-tailed testing, or a default of no
  correction on a four-variation test.
- Changing allocation on a live test (every vendor read warns of it).
- Letting a consent tool block the tool's cookies, so the tool runs but
  buckets again each visit: the sample-ratio flag usually shows it.
- Quoting a vendor's setting from memory: names and defaults moved in
  2026 (VWO became Wingify; cookie prefix changed on 14 June 2026).

## Choosing

- Marketing site, no developer, 20,000 visits a month. Fits: a visual
  client-side tool or the site builder's own testing. Does not fit: a
  flag platform (needs code). Near alternative: a prototype test with
  blind `task-visitor` runs before traffic.
- Shop changing delivery thresholds and prices. Fits: a flag platform
  or the shop's server-side route. Does not fit: a visual editor (price
  shown but not charged). Near alternative: a before-after: weaker.
- Agency with many small clients and no budget. Fits: PostHog's free
  start, or a GrowthBook the client's developer hosts. Does not fit: a
  paid tool per client (needs the owner). Near alternative: hand-coded
  splits: no statistics safeguards.
- Client wants to read results daily and decide early. Fits: a
  sequential type (Convert Sequential, Wingify Sequential) or a
  Bayesian read with a written threshold. Does not fit: a fixed
  horizon read checked daily. Near alternative: fixed horizon with a
  calendar date: slower, simpler.
- Test with four or more variations. Fits: a tool with correction
  across variations (Convert, Wingify) switched on. Does not fit:
  default "none". Near alternative: two rounds of two variations.
- Page where a flash is unacceptable (hero, price). Fits: a synchronous
  head snippet served in the response (Optimizely's own rule), or
  server-side split. Does not fit: async via a tag manager. Near
  alternative: test below the fold.
- Client on Webflow wanting AI-chosen variants. Fits: Webflow Optimize
  for a lift-seeking page, accepting a weaker read. Does not fit: a
  test that must prove a cause for a board.

[eng]: ../f5/test-engineering.md
[gb]: ../f5/growthbook-setup.md
[ps]: ../../playbooks/test-platform-statistics.md
[cc]: ../../frameworks/conversion-counting.md
[srm]: ../j8/sample-ratio-diagnosis.md
[ps2]: ../../frameworks/page-speed-and-mobile.md
