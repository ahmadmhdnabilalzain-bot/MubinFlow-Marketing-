# Tools the role operates

Verified: 2026-12-06

Each entry says what you use it for, the settings and reports that
matter, limits, what its API lets a program do, and pitfalls. Prices
change often and none is quoted. Platform limits are in
[API limits](frameworks/api-limits.md).

## Intake sizing

- `intake_read` with part `sizing`: returns, as data, how many pieces of
  which kind the client's budget and days hold (`asked`, `perWeek`,
  `perMonth`, with reasons, and `askedPieces`), or `available: false`
  with the reason. A calendar with more slots than `askedPieces`, or
  spanning more days than asked, is refused at submit. Read it first;
  when it is not available, say so and ask through the Account Manager.

## Native tools (always available)

- Instagram and Facebook apps and Meta Business Suite: scheduling,
  inbox, insights, Account Status for recommendation eligibility. [S60]
  Meta's help page confirms scheduling up to 365 days ahead with a Meta
  One Advanced plan or above, on mobile, for eligible public Instagram
  accounts. [S143] The standard horizon in the Instagram app is 30 days,
  25 posts a day. [S145] API: Graph API for
  publishing, comments and messaging with rules in the API limits
  file. [S54][S57]
  Pitfall: stories with stickers, trial reels and some formats need
  manual posting.
- LinkedIn Page admin: schedule 1 hour to 3 months ahead; cannot
  schedule events, multi-photo posts, reshares or LinkedIn poll
  posts; cannot promote a post until it is live. [S25] "Today's
  actions" suggests tasks. [S27]
  API: vetted Community Management API. [S29]
- X web composer: drafts and scheduling; the source label shows which
  client posted. [S33] API is pay per use. [S34]
- YouTube Studio: scheduled publishing, AI-use and paid-promotion
  settings, comment moderation (held for review, blocked words). [S43][S44]
  [S45] API quotas in [S41][S42].
- TikTok app and business tools: commercial content disclosure,
  commercial music library, automatic messages for qualifying
  business accounts. [S87][S88][S92] API: Direct Post with audit rules.
  [S81][S83]
- Snapchat Ads Manager public profile tools and Insights tab. [S98]
- Pinterest business tools: scheduling up to 30 days ahead; API tiers
  Trial and Standard. [S102][S104]
- Google Business Profile: posts, reviews and photos; API v4 for local
  posts and reviews. [S48][S51]

## Third-party schedulers

- Buffer: public API with a key from settings; limits depend on plan
  and are shared by all keys and connections, not per key: free 150
  per 15 minutes and 600 per 24 hours, the next plan 450 and 1,800,
  the third 1,500 and 6,000, plus a 30-day cap that grows with the
  number of channels (a free organisation with 2 channels gets 2,000
  a month); a 429 names the window that tripped. Daily posting caps
  per channel are separate (`dailyPostingLimits`). [S1][S2] Use for
  multi-network scheduling and a queue.
- Sprout Social: public API needs a plan with API access; it can create
  posts only as drafts; it publishes to many networks as drafts and
  reads analytics; limits 60 requests per minute and 250,000 a
  month; Instagram stories cannot be created directly. [S3] Use for
  the inbox, approval flows and reports at larger accounts.
- Metricool: API on Advanced and Custom plans; scheduling endpoint
  with future publication time; Instagram and TikTok may need manual
  confirmation in the app unless `autoPublish` is true (without it
  the post reaches the phone as a notification, and shows PUBLISHED
  before the person confirms it); free and Starter plans have no API;
  each network's own daily limit still applies. [S4]
- Blotato: API for paid plans; posts by scheduled time or next free
  slot; check the publish status (query it again) because an
  accepted response is not a published post; every paid plan
  includes the API, and generating a key ends
  the free trial and starts the paid plan at once; named networks on
  the page include X, Facebook, Instagram, LinkedIn and Google
  Business Profile. [S5]
- Hootsuite: REST API with OAuth 2, webhooks and a publishing API that
  schedules posts with media; its page lists TikTok, YouTube and Bluesky
  as not supported by the publishing API, and also covers inbox, SCIM
  user provisioning and employee-advocacy (Amplify) APIs. [S136]
- Later: its help and API pages returned not found on 2026-12-14, so
  this pack states nothing about its API; ask the vendor for the
  documentation before choosing it. [unverified]

Our publishing runs on our own route; a new paid tool needs the owner.
Advising on a client's own scheduler [judgment]: choose the one whose
approval flow fits the sign-off chain, whose Arabic text handling you tested
in a phone-size preview, and that publishes your formats natively; run one test
post on a spare account.

## Listening and trend tools

- Google Trends: relative interest scaled 0 to 100 from a sample;
  low volumes show 0; no API described on the page. [S7]
- Brandwatch: large source claims; Arabic not shown in its language
  selector. [S8]
- Meltwater: Arabic interface available; Arabic search coverage not
  shown. [S9]
- Meta Content Library: research only, not commercial. [S6]
- Platform trend screens and creative centres: read on the
  public page (the ScrapeCreators pack is held, 4ic) and measured with
  `packages/listening`; where neither
  reaches a screen, say "not available". Availability by region is
  [unverified].
Test any paid tool on 20 Arabic queries (dialect spellings, brand
names in Arabic script) before proposing it to the owner.
Query and sentiment testing for listening tools are in the
[social-listening](../social-listening/SKILL.md) pack.

## Inbox and moderation

- Meta inbox for Instagram and Facebook; automation via the Messaging
  API with the window rules. [S55][S56]
- WhatsApp is the client's own to answer; the agency sends no
  template or campaign there. Its rules, to advise only: templates
  are priced per delivered message. [S74][S75]
- YouTube Studio comment filters; TikTok comment manager for ads. [S45]
  [S91]
- X: automation limited to opted-in replies. [S36]

## Reporting and design

- Native insight exports are the ground truth for the report; use a
  scheduler's report only when it matches a native figure on one
  sample week.
- Canva or similar design tools sit with the Graphic Designer; ask for
  exports in each ratio from the master.
- Alt text and captions: write for access; alt text principles follow
  the W3C decision tree; Facebook shows how to add alt text before or
  after posting. [S18][S19]

## Production, design and automation tools: how the agent gets the result

Each tool below is run by the client or its own contractor from the
agent's written spec unless the app lists it. Where the app gives no
equivalent, the agent says "not available" and writes the spec.

- Premiere Pro, CapCut, DaVinci Resolve, After Effects: cutting,
  captions, grade and effects. Spec: the edit brief in
  [direct a video](playbooks/direct-the-video.md). Result: a master and
  exports the agent judges from the measures and the video reader's
  report, never by ear. Edit craft sits in
  the film-editor pack.
- Figma, Canva, Adobe Creative Suite: carousels, covers, thumbnails.
  Spec: [carousel brief](playbooks/carousel-and-thumbnail-brief.md).
  Craft sits in the graphic-designer pack.
- ManyChat or a similar flow tool: keyword-triggered DMs. Vendor pages
  could not be read [unverified]; Meta's rules set the limit. Spec:
  [DM funnel](playbooks/social-commerce-and-dm-funnels.md).
- Notion, Asana, Trello: content boards. Spec:
  [content system](playbooks/content-system-and-batching.md).
- Smart tools for captions, clips, voice and B-roll: the app's media tools
  with their attempt and cost caps; see
  [smart production](frameworks/ai-production.md).
- Platform insights (retention curves, saves, shares): read in the app;
  see [retention analytics](frameworks/retention-analytics.md).
- Spark Ads and partnership ads: set up by the PPC Specialist; see
  [paid creative](playbooks/paid-social-creative.md).

## Pitfalls across tools

- Time zone defaults to the user's location.
- A tool that shows "scheduled" while the network later rejects it.
- Tokens expiring: set a monthly reconnect check.
- Shared logins: use named access and role-based permissions.
- Costs creeping on pay-per-use APIs. [S34]

## site_look (the agency's own tool)

- Use: see one page of the client's own site as a person does, and
  read facts measured in it (title, headings, links, forms, weight,
  load times, console errors, fonts, colours).
- Settings: `address` and `view` (`desktop` or `mobile`); nothing else.
- Limits: 120 looks a task at the client's pages and 30 at a rival's
  own website, a failed look counted; 45 seconds a look; up to four
  pictures. Only the client's own site, a link given at intake, and a
  rival's own website that a signed research dossier or competitor
  watch names. The assessments come before the dossier, so they look at
  no rival's site. Private and local addresses are refused.
- Does not: type, log in, send a form or keep a cookie. A page behind a
  sign-in is refused: write "not seen: behind a sign-in".
- Pitfall: a load time is one lab reading from one machine; a fact
  that could not be measured says so, and is never filled in.

## hour_to_post (the agency's own tool)

- Use: the hours to post on for one platform, in Gulf time, and the
  route that gave them.
- Settings: `platform`.
- Limits: the route is the audience's own active hours where the
  platform gives them; else the account's own results by hour (ten
  posts or more); else the leaders' (twenty or more); else the pack's
  default, which is a starting hypothesis.
- Does not: promise a result, or hold for posts that were never read.
- Pitfall: a default route is a guess to be replaced by the account's
  own data; write the route beside the hour.

## social_report (the agency's own tool)

- Use: the figures of the weekly social report, worked out by code from
  the daily readings against the client's own earlier weeks. Call it
  once the week's readings are in, before you write the report, and
  again with your figures as claims before the report goes out.
- Inputs: `client` (the task's client only), `week` (ISO, such as
  `2026-W49`), `platforms` (each one in the report), and `claims`: each
  figure you state, as platform, figure (reach, views, profileVisits,
  likes, comments, shares, saves, interactions, linkTaps, followers),
  measure (`total`, `perDay`, `daysRead`, `base`, `changePct`) and value.
- Reading the answer: a figure is `given` or `not-given` with the
  platform's reason. Fewer than four days read means the week is not
  enough: report the days read and no change. Followers is a net gain,
  not a total. A refusal names every claim that differs: fix the
  report to the computed figure and call again.
- Tell the client: what moved against their own earlier weeks, the
  days it rests on, and what the platform did not give.
- Does not: say why a post worked, compare with other accounts, fill a
  missing day, or promise a result. Paid spend is not here.
- Pitfall: carrying last week's figure into a week with failed
  readings; write "not read" for the days missing.


## Rivals' public figures: official routes before any scraper

- Instagram: when the client has connected its Instagram business
  account, `public_read` reads a rival's followers, post count and
  recent posts with like and comment counts through Meta's business
  discovery, using the client's own link. Age-gated accounts are not
  returned. [S181] Calls count over a rolling hour. [S182]
- YouTube: channel and video statistics come from the YouTube Data
  API, a unit a call against a daily allowance. [S183]
- TikTok, Facebook, and Instagram where the client has not linked its
  account: the data provider behind `public_read`, only because no
  official route gives the figure. Every row names its source
  (`instagram-business-discovery`, `youtube-data` or `provider`); say
  which in the report.
- Rivals' running ads: `platform_read` question `rival-ads` with
  `pageIds` (up to ten) reads Meta's Ad Library API. For ads that did
  not reach the EU it returns only social issue, election and political
  ads, so for the UAE an empty answer is "not given", never "no ads".
  [S180] Say so, and give the client the link to the public Library page;
  no program reads that page, so mark it "not read". Meta's own overview page
  of the API could not be read (robots; 403). [S184]
- Never log in as a person; never use a scraper that works around a
  block. A refusal is reported in the platform's words.
