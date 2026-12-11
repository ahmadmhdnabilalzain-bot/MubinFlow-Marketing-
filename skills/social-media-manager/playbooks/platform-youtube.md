# Playbook: YouTube and Shorts

Verified: 2026-12-06

## Trigger

A client has long-form material worth keeping (how-to, tours,
explainers) or wants search-driven discovery; or wants Shorts.

## Inputs

`video-brief`, `copy-deliverable` (title, description),
`design-deliverable` (thumbnail), final video, `content-pillars`.

## Facts to plan with

- Shorts can run up to 3 minutes, vertical, up to 1080p; title up to
  100 characters. [S38]
- Since 2025-03-31 a Short's view counts every start or replay with no
  minimum watch time; "engaged views" is the old definition. [S38]
- YouTube says videos are ranked on performance and viewer
  personalisation, including whether viewers choose to watch, average
  view duration, percentage viewed, likes and survey results, with no
  preference for a format. [S39] Its recommendation page says the
  Shorts feed may tune toward recency and that experimenting with
  Shorts does not inherently hurt a channel. [S137] It states no
  posting cadence; treat any cadence claim as [judgment].
- Recommendation signals include watch and search history,
  subscriptions, likes, dislikes, "not interested" and surveys; AI-made
  video can be recommended as widely as other video. [S40]

## The hook and the first 30 seconds

Long form: the report's "Intro" is the share still watching after 30
seconds, and the first leak is an opening that does not match the title
and thumbnail, so open on what the title promised. Move the best
content earlier because audiences shrink with length. For a talk or
podcast, give a cold open (the best line first), chapters, the
sponsor mention placed on purpose and clip hooks cut for Shorts
[judgment]. Shorts: "jump in", tight framing, audio that announces
itself, a real person using the product. [S175] The paid-promotion
mark shows viewers a message; its length was not read, so state none.
Published "good" retention values conflict: compare with the channel's
own videos of the same length. [S153]

## Steps

1. Choose the role: search library (long-form, evergreen) or short-form
   discovery (Shorts). Done when written in the strategy.
2. Write the title with the viewer's search phrase in Arabic or
   English as the audience searches it; a thumbnail with one idea and
   readable text at phone size. Done when both are signed off.
3. Set the disclosures in YouTube Studio: paid promotion label for any
   sponsorship [S44]; "AI use" for realistic AI-made or altered
   content. [S43]
4. Moderation: set comments to Basic or "hold all" for sensitive
   topics, add blocked words, hold links. Held comments stay in Studio
   up to 60 days. [S45]
5. Publish; reuse the cut-down as a Short through
   [repurposing](../frameworks/repurposing.md).
6. Log it.

## Automation

The Data API gives each project 10,000 units a day for general
endpoints and, as listed in current documentation, a separate bucket
of 100 uploads a day at 1 unit each; comment writes cost 50 units.
[S41][S42] An omitted privacy status uploads as public and
`notifySubscribers` defaults to true, so set both in code. [S42]

## Decision points

- Reach goal and a camera team: Shorts weekly plus one long-form a
  month. No team: long-form only if it can be filmed in one session.
- Do not chase the Shorts partner threshold (1,000 subscribers and 10
  million qualified views in 90 days [S38]) for a local service
  business; it is not the goal.

## Quality gate

Pre-publish checklist plus title, thumbnail, captions, end screen.

## Failure modes

- Landscape clips posted as Shorts with black bars: shoot vertical.
- Disclosure missed on a sponsored video: repeated non-disclosure can
  bring labels, removal or partner suspension. [S43]

## Effort

Long-form: 6 to 10 hours per video including editing; Short: 2 hours.

## Arabic and dialect: what the platform says (checked 2026-12-11)

- YouTube Help "Use automatic captioning"
  (support.google.com/youtube/answer/6373554) lists Arabic as a
  supported automatic caption language and warns that dialects,
  accents and noise can make captions wrong; edit them. Live
  captions were English only in the summary read (2026-12-11).
- Which Arabic dialects are recognised: not found. Captions follow the
  video's default language, so set it to Arabic.

No platform gives dialect advice; the dialect choice is ours
(`copywriter` dialect files). Search summaries only; re-read the
official page before quoting. Arabic lines stay `[4cx pending]`.
