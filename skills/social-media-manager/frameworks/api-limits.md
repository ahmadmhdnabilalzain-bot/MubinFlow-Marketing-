# API and automation limits by platform

Verified: 2026-12-06

## When to use

Use before building or approving any automated posting, replying or
messaging. Limits change often; read the platform page again before a
build, and read live allowances through the API where one exists.
Host rules for tools are in [tools](../tools.md).

## Principles

1. Scheduling by an approved tool or the official API is fine on every
   platform below; engagement automation is where accounts get hurt.
2. Never automate likes, follows, unsolicited mentions or mass DMs.
3. Every auto-reply needs an opt-out path and a human handover.
4. An API "accepted" response is not "published": poll status.
5. Test with a spare account before the client's.

## Posting limits

- Instagram: API publishing needs a professional account and public
  media URLs; the docs print both 100 and 50 posts per 24 hours, so
  read `content_publishing_limit`; containers expire after 24
  hours. [S17]
- Facebook Pages: schedule from 10 minutes to 30 days (another page says
  75); API reels 3 to 90 seconds, 30 per Page per 24 hours. [S21]
- Threads: 250 posts and 1,000 replies per 24 hours; 500 characters. [S21]
- TikTok: Direct Post 6 requests a minute per token, about 15 posts a day
  per creator; unaudited apps post private only. [S25]
- YouTube: default 100 uploads a day and 10,000 units for other
  methods; comments writes cost 50 units. [S14]
- LinkedIn: access is by vetted product; development tier 500 requests
  per app and 100 per member; limits shown in the developer portal.
  [S11]
- X: pay per use; creating a post costs $0.015, with a URL $0.200. [S12]
- Pinterest: Trial tier Pins are private to the creator; limits per
  day or minute by tier. [S28]
- Snapchat: Public Profile API posts Spotlight 5 to 300 seconds;
  allowlist access is [unverified]. [S27]
- Google Business Profile: local posts API v4; approved project;
  no sandbox; reviews can be replied to through the API. [S16]

## Comment and message automation rules

- Instagram: reply, hide and delete via API; private reply once per
  comment within 7 days; messaging only after the user has messaged,
  24 hours standard, 7 days with a human-agent tag. [S17]
- Meta advises disclosing that a chat is automated and offering a
  handover to a person. [S17]
- X: automated replies only to users who engaged first, one per
  interaction, opt-out honoured; AI-powered reply bots need X's
  written approval; no automated likes or hiding. [S12]
- LinkedIn: bots that message, connect or inflate engagement are
  prohibited. [S10]
- TikTok: automatic messages only for qualifying business accounts;
  keyword replies are exact match. [S26]
- YouTube: held comments stay up to 60 days; blocked words list holds
  matches for review. [S13]
- WhatsApp Business Platform: free-form replies only inside 24 hours of
  the user's last message; templates outside it. [S23]

## Rate-limit mechanics

- Instagram non-messaging limits scale with impressions (4,800 times
  impressions per 24 hours); messaging has per-second caps. [S17]
- LinkedIn limits reset at midnight UTC and an alert comes at 75%. [S11]
- Sprout's API: 60 requests a minute, 250,000 a month. [S2]
- Buffer limits depend on plan (for example 150 per 15 minutes on the
  free plan). [S1]
- On 429 responses back off exponentially and queue; never rotate
  tokens to evade.

## What a program may and may not do (summary)

Allowed: schedule, publish, read analytics, list comments, hide spam by
rule, reply to opted-in conversations inside the window, escalate.
Not allowed or high risk: follow or like automation, comment on
strangers' posts, DM people who did not message first, scrape
profiles, fake engagement, post on a user's behalf without consent.

## Failure modes

- Building on a limit that was cut: re-read before each build.
- Silent 201s with a failed publish: poll. [S3]
