# Playbook: Threads

Verified: 2026-12-14

## Trigger

A client with a conversational brand voice and an existing Instagram
audience. Threads' ad reach in the UAE is small beside Instagram and
TikTok; read the [UAE market pack](../../uae-market/SKILL.md) (its
media-platforms file) for the sourced figures. Add it only after
Instagram and one other platform run well [judgment].

## Facts to plan with

- Text posts are up to 500 characters; images JPEG or PNG up to 8 MB;
  video up to 5 minutes and 1 GB; carousels of 2 to 20 items. [S69]
- The API allows 1,000 replies per rolling 24 hours; read the live
  figure from `threads_publishing_limit`. [S69] The 250 posts cap is
  in the platform-specs pack, Pinterest and Threads file.
- Reply controls: everyone, accounts you follow, mentioned only,
  parent author only, followers only; replies can be hidden through
  the API. [S70]
- One topic tag per post, 1 to 50 characters; in-text, the first valid
  tag is the one used. [S70]
- Limits per rolling 24 hours: 250 API posts, 1,000 replies, 100
  deletions and 500 location searches; a carousel counts as one post.
  [S69] Image ratio 0.01:1 to 10:1 (9:16 advised), sRGB, scaled down
  above 4096 x 4096. [S70]
- A link preview comes from `link_attachment` or the first link, and
  only on text-only posts; a media post gets none. [S70]

## Inputs

`content-pillars`, `copy-deliverable`, `brand-guidelines` for voice,
`access-checklist` (Threads login via Instagram).

## Steps

1. Post two to three times a week: opinions, questions, short
   behind-the-scenes lines. Done when scheduled.
2. Ask one question per post; reply to replies for 30 minutes.
3. Set reply controls for sensitive topics.
4. Log.

## Decision point

If the client cannot reply within hours, skip Threads: a conversation
network punishes silence.

## Re-read 2026-12-14

- Text 500 characters, and for the limit emojis count as their UTF-8
  bytes, so a post heavy in emoji holds fewer than 500 visible
  characters; test the real post. Carousels hold 2 to 20 items and
  count as one post against the rate limit; media must sit on a public
  URL, which Threads fetches. [S69]

## Choosing

- A brand with a conversational voice and a short line to say: Threads.
  Not a client with only long-form material.
- Reuse of an Instagram caption: trim to the first line. Not the whole
  caption: the 500 limit and the voice differ.
- A carousel of 2 to 20: when the idea needs steps. Not a single image
  with a paragraph.
- Automation: the API with public media URLs from an approved app. Not
  a scraped feed.

## Failure modes

- A caption over the platform's length: shorten the same message; do
  not write a new post; see [fit one post](../frameworks/repurposing.md).
- Treating tags as hashtags; use one topic tag only. [S70]

## Effort

Two hours a week.

## Arabic and dialect: what the platform says (checked 2026-12-11)

- Threads guidance on Arabic or dialect, or on translation:
  not found. One search on 2026-12-11 returned nothing for Threads;
  Meta's Threads help pages were not reached.

No platform gives dialect advice; the dialect choice is ours
(`copywriter` dialect files). Search summaries only; re-read the
official page before quoting. Arabic lines stay `[4cx pending]`.
