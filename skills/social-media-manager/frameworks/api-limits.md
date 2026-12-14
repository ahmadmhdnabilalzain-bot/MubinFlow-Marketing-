# API and automation limits by platform

Verified: 2026-12-06

## When to use

Use before building or approving any automated posting, replying or
messaging. Limits change often; read the platform page again before a
build, and read live allowances through the API where one exists.
Host rules for tools are in [tools](../tools.md).

## Limits by platform (read first)

### Posting

- Instagram: API publishing needs a professional account and public
  media URLs; the page (updated 20 Oct 2026, read 2026-12-14) still
  prints 100 posts per 24 hours under Rate Limit and 50 under the
  carousel limits, so plan with 50 and read `content_publishing_limit`
  for the live figure. A carousel holds up to 20 items and counts as
  one post; JPEG is the only image format; containers expire after
  24 hours; re-query `status_code` once a minute, five minutes at most (a
  status check, not an audience poll).
  [S54]
- Facebook Pages: schedule from 10 minutes to 30 days; the Pages API
  page read 2026-12-14 no longer mentions 75. [S71] The reels page
  gives no scheduling range. [S72] The 30 API reels per 24 hours are
  in the
  platform-specs pack, Facebook file.
- Threads: 1,000 replies per 24 hours [S69]; the 250 posts per 24 hours
  are in the platform-specs pack, Pinterest and Threads file.
- TikTok: Direct Post 6 requests a minute per token, about 15 posts a day
  per creator; unaudited apps post private only; read endpoints allow
  600 requests a minute and limits can be raised on request. [S81][S82]
  [S83][S85] The guidelines list a utility that uploads to accounts
  "you or your team" manage as not acceptable use of Direct Post, so
  for managed accounts use TikTok's own scheduler or an audited tool;
  an unaudited client posts private only. [S81]
- YouTube: default 100 uploads a day and 10,000 units for other
  methods; comments writes cost 50 units. [S41][S42]
- LinkedIn: access is by vetted product; development tier 500 requests
  per app and 100 per member; limits shown in the developer portal.
  [S29][S30]
- X: pay per use; creating a post costs $0.015, with a URL $0.200. [S34]
- Pinterest: Trial tier Pins are private to the creator; limits per
  day or minute by tier. [S103][S104]
- Snapchat: Public Profile API posts Spotlight 5 to 300 seconds;
  allowlist access is [unverified]. [S96]
- Google Business Profile: local posts API v4; approved project;
  no sandbox; reviews can be replied to through the API. [S48][S50][S51]

### Comments and messages

- Instagram: reply, hide and delete via API; private reply once per
  comment within 7 days; messaging only after the user has messaged,
  24 hours standard, 7 days with a human-agent tag. [S55][S56][S57]
- Meta advises disclosing that a chat is automated and offering a
  handover to a person. [S55]
- Facebook Pages: comments can be read, replied to, hidden and deleted
  through the Graph API (`is_hidden` applies to Page comments). [S140]
  A private reply is one message, sent within 7 days of the post or
  comment; the thread continues only if the person answers, inside the
  24-hour window. [S139] Messenger messages need the person to have
  started the conversation; the standard window is 24 hours (up to 7
  days after a click-to-message ad) and may carry promotion. [S138]
  Outside it, a tagged message must be non-promotional, and the Human
  Agent tag gives a human 7 days; three older tags returned an error
  from 27 April 2026. [S138] Promotion outside the window needs
  Sponsored Messages, One-Time Notifications or Marketing Messages.
  [S138] Disclose automation where law requires it and as good
  practice. [S138]
- X: automated replies only to users who engaged first, one per
  interaction, opt-out honoured; an AI reply bot needs X's prior
  written and explicit approval; no automated likes or hiding. [S36]
- LinkedIn: bots that message, connect or inflate engagement are
  prohibited. [S31][S32]
- TikTok: automatic messages only for qualifying business accounts;
  keyword replies are exact match. [S92]
- YouTube: held comments stay up to 60 days; blocked words list holds
  matches for review. [S45]
- WhatsApp Business Platform: free-form replies only inside 24 hours of
  the user's last message; templates outside it. [S75]

### Rate-limit mechanics

- Instagram non-messaging limits scale with impressions (4,800 times
  impressions per 24 hours); messaging has per-second caps. [S58]
- LinkedIn limits reset at midnight UTC and an alert comes at 75%. [S30]
- Sprout's API: 60 requests a minute, 250,000 a month. [S3]
- Buffer limits depend on plan (for example 150 per 15 minutes on the
  free plan). [S2]
- On 429 responses back off exponentially and queue; never rotate
  tokens to evade.

## Principles

1. Scheduling by an approved tool or the official API is fine on every
   platform above; engagement automation is where accounts get hurt.
2. Never automate likes, follows, unsolicited mentions or mass DMs.
3. Every auto-reply needs an opt-out path and a human handover.
4. An API "accepted" response is not "published": check status.
5. Test with a spare account before the client's.
6. When two pages of one platform give different limits, plan with the
   lower figure, read the live allowance through the API where one
   exists, and tag the conflict in your notes.

## What a program may and may not do (summary)

Allowed: schedule, publish, read analytics, list comments, hide spam by
rule, reply to opted-in conversations inside the window, escalate.
Not allowed or high risk: follow or like automation, comment on
strangers' posts, DM people who did not message first, scrape
profiles, fake engagement, post on a user's behalf without consent.

## Failure modes

- Building on a limit that was cut: re-read before each build.
- Silent 201s with a failed publish: check status. [S5]

## Choosing

- **Scheduler's own connector** fits a client posting on the
  platforms the tool lists; not a bespoke build, because the vendor
  carries the audit and the limit changes.
- **Direct API** fits a function no scheduler holds (a status
  poller, a reply queue); not a monitoring job on X read per post,
  because reads are metered and capped at 3 million a month. [S34][S35]
- **Read your own data** on X when the job is the client's own posts
  and mentions: the owned-read rate is $0.001 a resource against
  $0.005 for any other post (read 14 Dec 2026). [S34]
- **Reply automation** fits people who opted in by replying or
  messaging; not keyword searches or follows. [S36]
- When two pages disagree, plan with the lower figure (rule 6).
