# Playbook: Instagram

Verified: 2026-12-06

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
  like and audio-page visits. [S18] The page is dated 2023; no newer
  full explainer was found.
- Instagram says it shows less of reels that are low-resolution,
  watermarked, muted, bordered, mostly text, or already on
  Instagram. [S18]
- Originality: accounts mainly posting unoriginal content are left out
  of recommendations; this now covers photos and carousels. A border,
  watermark, subtitle or credit on someone else's work does not make
  it original. [S18] Identical copies are replaced by the original in
  recommendations. [S18]
- Recommendations use only public accounts; use vertical 9:16, high
  resolution, no borders, and reels of 3 minutes or less for
  unconnected audiences. [S18]
- For search: a handle and profile name that relate to the content,
  keywords in the bio, and keywords and hashtags in the caption rather
  than in comments. [S18]
- Check Account Status (Settings, Account) for recommendation
  eligibility. [S18]

## Format facts

- Reels up to 3 minutes can reach non-followers. [S18] The creation
  limit, aspect-range and caption character limit could not be read on
  a primary page today; check in the app before relying on them.
  [unverified]
- Carousels hold up to 20 items; all crop to the first item's ratio.
  [S17]
- Instagram will gradually cut caption hashtags to five, per press
  reporting; confirm in the app. [S19] Plan for five or fewer.
- Trial reels show a reel to non-followers first and can be shared to
  followers by hand or automatically after 72 hours. [S20]
- Collab posts invite up to three co-authors (2023 figure). [S20]
- Broadcast channels are one-way; followers react and vote. [S20]

## Steps

1. Set role: reach (reels), trust (carousels, stories), action
   (stories with link sticker, broadcast). Done when each has a share
   of the calendar.
2. Brief reels with the [video brief playbook](video-brief.md); hook
   inside 3 seconds. [S18]
3. Test risky or new formats as trial reels first. [S20]
4. Write alt text and a caption with the target keyword in the first
   sentence; put hashtags last, within the limit.
5. Publish; check the first 30 minutes; reply to every comment in the
   first hour on posts that carry a question [judgment].
6. Log the post. After 24 hours read reach, saves and shares.

## Decision points

- Reusing a TikTok with its watermark: do not; export clean. [S18]
- Reposting customer content: ask permission and use the share or
  collab features rather than a screenshot. [S18]
- Hashtag stuffing: stop; relevant tags help, irrelevant ones can
  reduce distribution. [S18]

## Automation (Graph API)

- Publishing needs a professional account linked to a Page; media must
  be on a public URL; containers expire after 24 hours. [S17]
- The page gives both 100 and 50 posts per 24 hours; read the live
  allowance from `content_publishing_limit` before a batch. [S17]
- Comments: list, reply, hide and delete are supported; Meta
  recommends webhooks over polling. [S17]
- Messaging: a business can message only after the user has; the window
  is 24 hours, extended by a human-agent tag to 7 days for human
  replies. [S17] A private reply to a comment must go within 7 days
  and allows one message until the person replies. [S17]
- Limits: non-messaging calls per 24 hours are 4,800 times the
  account's impressions; messaging has per-second limits. [S17]
- Disclose automation to users where required and as good practice;
  hand over to a person on request. [S17]

## Quality gate

[Pre-publish checklist](../checklists/pre-publish.md).

## Failure modes

- Recommended reach drops after reposting aggregated content: check
  Account Status. [S18]
- Containers fail silently: poll status once a minute for up to five
  minutes. [S17]

## Effort

Three posts a week plus daily stories: about 8 hours a week with
assets supplied.
