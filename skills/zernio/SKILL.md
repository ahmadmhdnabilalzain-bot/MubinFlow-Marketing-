---
name: zernio
description: >-
  Shared knowledge pack on Zernio, the connect and publishing service
  the agency uses to link client accounts and post for them: the
  account model, one-click Connect per platform, scopes and posting-only
  access, the post request, media upload, per-platform posting rules for
  Instagram, Facebook, TikTok, LinkedIn, YouTube, Threads, X, Pinterest,
  Snapchat and Google Business, captions and first comments, scheduling
  and queues, Asia/Dubai time, rate limits and caps, errors, retries and
  idempotency, webhooks, analytics, price per account in dirhams, and
  what the route cannot do against each platform's own app. Load before
  connecting, scheduling or reporting on any client account.
---

# Zernio

## What this pack is for

The social media manager, the community manager and the account
manager use it. It holds what the best operator of this service knows:
every setting, limit and failure that matters for the agency's use,
read from Zernio's own documentation on 2026-12-13, and the methods
that stop a double post, a wrong time or a surprise bill.

The documentation changes. Every figure carries a source tag and
`sources.md` lists each page's address. Before a paid or public run,
re-read the page behind any figure the run depends on; when page and
pack disagree, the page wins and the file is reported as stale. No
key, secret or client fact is written here.

Owner rules in force: the content creation and scheduling service
makes the pieces and schedules and publishes them through the client's
connected accounts, each piece also as a story (LEDGER 4ul, 4un); the
ads management service owns comment and DM replies (4uo); client
content is released by the client first (48 hours of silence approves,
4ry; a regulated client gives their own yes); prices are the owner's
(4uk); nothing goes to the owner, the managing director settles (4gi).

## How to use it

1. Pick the job in the router and read that file first.
2. Before any call, read [posting request](posting-request.md) and
   [time zones](time-zones-gulf.md).
3. Before any link goes to a client, read
   [scopes and access](scopes-and-access.md).
4. Read the plan through `scripts/check-zernio-plan.mjs` before a
   month is queued.

## Operating principles

1. Ask for the least that works: posting and read-only numbers for the
   content service; the ads management service adds comments,
   messaging and ads. Add an area only for what the service needs.
2. Send `timezone: "Asia/Dubai"` on every request and every queue;
   read the stored time back.
3. Send an idempotency key on every create, derived from the grid row;
   never recreate a held or timed-out post.
4. Fit the caption to each platform with `customContent`; the lowest
   limit decides.
5. Pre-flight before the slot: account health, a TikTok dry run, the
   media address opens.
6. Trust per-target events, not the create response; open the live
   post at the slot.
7. Say what the route cannot do before the client expects it.
8. Cost the client on the workspace ladder, not on a flat figure.

## Router

- [Account model](account-model.md): read when a client needs a
  profile, a key, an id or the API address.
- [Connect flow](connect-flow.md): read when a client must connect an
  account or a link fails.
- [Connect per platform](connect-per-platform.md): read when a client
  names a platform and you need its account prerequisites.
- [Scopes and access](scopes-and-access.md): read when a client asks
  "what can you do on my account?" or before building a link.
- [Posting request](posting-request.md): read before any post call or
  when a post is in the wrong state.
- [Media and uploads](media-and-uploads.md): read when attaching a
  file or a media error appears.
- [Instagram](instagram-posting.md): read for a feed post, carousel,
  reel or story.
- [Facebook](facebook-posting.md): read for a Page post, reel or story.
- [TikTok](tiktok-posting.md): read for a video, a photo carousel, a
  draft or a post stuck uploading.
- [Other platforms](other-platforms-posting.md): read for LinkedIn,
  YouTube, Threads, X, Pinterest, Snapchat or Google Business.
- [Captions and first comment](captions-and-first-comment.md): read
  when one piece goes to several platforms or a link must be placed.
- [Scheduling and queues](scheduling-and-queues.md): read when the
  grid is entered, moved or stopped.
- [Time zones](time-zones-gulf.md): read before any scheduled time or
  when a post went out at the wrong hour.
- [Rate limits and caps](rate-limits-and-caps.md): read on a 429, a
  catch-up or a held post.
- [Errors and retries](errors-and-retries.md): read when a call or a
  post fails or a retry might double-post.
- [Comments](comments-api.md): read when a client approved comment
  replies, or a `comment.received` event is missing or doubled.
- [Webhooks](webhooks.md): read when the product must learn an outcome
  or a delivery is missing.
- [Analytics](analytics.md): read for the monthly check, best hours or
  before-and-after numbers.
- [Pricing and cost](pricing-and-cost.md): read when costing a client
  or checking its cost against half the fixed price.
- [Limits against the native apps](limits-against-native.md): read
  before promising a format, a sticker, a link or an edit.
- [Advanced methods](advanced-methods.md): read when designing or
  reviewing the integration.
- [Playbook: schedule a month](playbook-schedule-a-month.md): read to
  take a scheduling client from brief to hand-in.
- [Example: café and clinic](examples-cafe-clinic.md): read for a
  Dubai café and a Sharjah clinic worked through.
- [Example: B2B firm and gym](examples-b2b-gym.md): read for an Abu
  Dhabi firm and an Ajman gym worked through.
- [Sources](sources.md): read to check where a fact comes from.

The checker `scripts/check-zernio-plan.mjs` reads a plan as JSON:
accounts with scopes, posts with entries, media, keys, a cost block
and each row's `calendarAt`. It flags scopes, times (gone by, no
zone, over 15 minutes from the calendar), captions, keys, media, caps, platform
fields and a cost above half the smaller package price.

Shared packs: [platform-specs](../platform-specs/SKILL.md) for
formats and ratios; [compliance](../compliance/SKILL.md) for law,
consent and platform policy; [uae-market](../uae-market/SKILL.md) for
the calendar and audience hours; [measurement](../measurement/SKILL.md)
for metric definitions.
