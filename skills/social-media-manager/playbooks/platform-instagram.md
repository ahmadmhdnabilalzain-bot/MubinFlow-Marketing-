# Playbook: Instagram

Verified: 2026-12-10 (partly; see [unverified] tags)

## Trigger

Any consumer client: Sahaab, Rimal and Daleel all run Instagram. Use
this before planning reels, carousels, stories or automation.

## Inputs

`content-pillars`, final assets, `community-rules`, the platform
strategy cadence.

## What Instagram says about ranking

- Feed uses your activity, post information (popularity, recency),
  poster information, your history with the poster and predicted
  actions; Stories lean on closeness; Explore weighs engagement count
  and speed more heavily; Reels use predicted reshare, watch-through,
  like and audio-page visits. [S59] The page is dated 2023; no newer
  full explainer was found.
- Instagram says it shows less of reels that are low-resolution,
  watermarked, muted, bordered, mostly text, or already on
  Instagram. [S59]
- Originality: accounts mainly posting unoriginal content are left out
  of recommendations; this now covers photos and carousels. A border,
  watermark, subtitle or credit on someone else's work does not make
  it original. [S60] Identical copies are replaced by the original in
  recommendations. [S61]
- Recommendations use only public accounts; use vertical 9:16, high
  resolution, no borders, and reels of 3 minutes or less for
  unconnected audiences. [S62][S64]
- For search: a handle and profile name that relate to the content,
  keywords in the bio, and keywords and hashtags in the caption rather
  than in comments. [S62]
- Check Account Status (Settings, Account) for recommendation
  eligibility. [S60]

## Format facts

- Reels up to 3 minutes can reach non-followers. [S63] A reel can be
  uploaded at any ratio from 1.91:1 to 9:16, at a minimum of 30 frames
  a second and 720 pixels; the recommended cover is 420 x 654 px.
  [S135] The in-app creation limit and the caption character limit could
  not be read on a primary page today. [unverified]
- Carousels hold up to 20 items; all crop to the first item's ratio.
  [S54]
- Caption hashtags: the current limit is 30 per the
  [platform specs pack](../../platform-specs/SKILL.md) (its Instagram
  file, from the platform's page). Press reports Instagram will cut it
  to five; that is reported, not on the platform's page. [S65] Plan
  for five or fewer.
- Your Algorithm: Instagram's own post (about.instagram.com, "Control
  Your Instagram Reels Algorithm") says viewers can see a summary of
  their interests and add or reduce topics, and that the choice shapes
  Feed, Reels and Explore. [unverified] Consequence: a post is shown to
  people who asked for its topic, so name the topic in the first
  sentence and the on-screen text; off-topic hooks lose the viewers who
  muted it [judgment]. Read the page again before quoting rollout
  dates; the date one guide gives for the main feed is [unverified].
- Trial reels show a reel to non-followers first and can be shared to
  followers by hand or automatically after 72 hours. [S66] No
  official limit on repeating the same trial reel was found; guides
  quote daily caps of 5 to 20 that Instagram does not publish.
  [unverified] Do not trial one file repeatedly: change the hook or
  first frame each time and log every trial [judgment]. Mosseri has
  said trials get less reach than normal reels, so read them as a
  test, not a result. [unverified]
- Collab posts invite up to three co-authors (2023 figure). [S68]
- Broadcast channels are one-way; followers react and vote. [S67]

## Does scheduling cost reach?

Mosseri is reported to have said scheduling does not change reach
and that scheduled and live reels are ranked alike; the Help Center
wording was not read today. [unverified] Treat scheduling as safe, and
lose reach only through bad slots, unanswered comments and trending
audio that a scheduler cannot attach [judgment]. Test once per client:
four scheduled and four live reels of one format, compare median
reach in 72 hours; a gap under 20% is noise at that size [judgment].
Result: to measure in the first real job.

## Steps

1. Set role: reach (reels), trust (carousels, stories), action
   (stories with link sticker, broadcast). Done when each has a share
   of the calendar.
2. Brief reels with the [video brief playbook](video-brief.md); hook
   inside 3 seconds. [S62]
3. Test risky or new formats as trial reels first. [S66]
4. Write alt text and a caption with the target keyword in the first
   sentence; put hashtags last, within the limit.
5. Publish; check the first 30 minutes; reply to every comment in the
   first hour on posts that carry a question [judgment].
6. Log the post. After 24 hours read reach, saves and shares.

## Decision points

- Reusing a TikTok with its watermark: do not; export clean. [S59]
- Reposting customer content: ask permission and use the share or
  collab features rather than a screenshot. [S60]
- Hashtag stuffing: stop; relevant tags help, irrelevant ones can
  reduce distribution. [S63]

## Automation (Graph API)

- Publishing needs a professional account linked to a Page; media must
  be on a public URL; containers expire after 24 hours. [S54]
- The page gives both 100 and 50 posts per 24 hours; read the live
  allowance from `content_publishing_limit` before a batch. [S54]
- Comments: list, reply, hide and delete are supported; Meta
  recommends webhooks over polling. [S57]
- Messaging: a business can message only after the user has; the window
  is 24 hours, extended by a human-agent tag to 7 days for human
  replies. [S55] A private reply to a comment must go within 7 days
  and allows one message until the person replies. [S56]
- Limits: non-messaging calls per 24 hours are 4,800 times the
  account's impressions; messaging has per-second limits. [S58]
- Disclose automation to users where required and as good practice;
  hand over to a person on request. [S55]

## Quality gate

[Pre-publish checklist](../checklists/pre-publish.md).

## Failure modes

- Recommended reach drops after reposting aggregated content: check
  Account Status. [S60]
- Containers fail silently: poll status once a minute for up to five
  minutes. [S54]

## Effort

Three posts a week plus daily stories: about 8 hours a week with
assets supplied.
