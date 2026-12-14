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

## Settings reference (read 2026-12-14)

Vendor values, each read on the Help page named. Re-read before
quoting a limit to a client.

- Shorts: up to 3 minutes, up to 1080p, title up to 100 characters;
  the default privacy for creators aged 13 to 17 is private. [S12000]
- Thumbnails: ask for 3840 x 2160 (video) or 2160 x 3840 (Shorts),
  minimum width 640 px (video) or minimum height 640 px (Shorts), JPG
  or PNG, under 50 MB. A vertical video with a 16:9 thumbnail is
  replaced by an auto 4:5 image on home, explore and subscriptions;
  the 16:9 still shows on the watch feed and non-mobile. There is a
  daily upload limit that varies by channel history. [S12001]
- Chapters: the description lists at least three timestamps in
  ascending order, the first at 00:00, each chapter 10 seconds or
  longer. Manual chapters override automatic ones; a channel with an
  active strike gets no automatic chapters. [S12002]
- End screens: last 5 to 20 seconds, up to four elements (16:9); the
  video must be 25 seconds or more, not set as made for kids, mobile
  web or 360 video; viewers can hide them. [S12003]
- Captions: upload a file, type along, paste a transcript for
  auto-timing, or use automatic captions, which publish in the video's
  default language only. Auto-timing is not advised past an hour or with
  poor audio. [S12004]
- Live: vertical streams go live in both 16:9 and 9:16 by default from
  the Control Room; the vertical is a centre crop, a second stream key
  feeds a separate vertical layout from an encoder, and the vertical
  format cannot be added after the stream starts. The streamer must be
  16 or older. [S12005]
- Comments: None, Basic, Strict or Hold all; held comments stay in
  Studio for 60 days; subscribers-only comments carry a minimum
  subscription time of any, 1 hour, 1 day or 1 week and cannot be set
  channel-wide. Approved users skip every filter; hidden users also
  cannot create clips. [S12006]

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

- Shorts length, claims and music rules:
  [YouTube specs](../../platform-specs/organic/youtube.md); GOP
  and encode: [encoding settings](../../platform-specs/encoding-settings.md).
- Edit lists and two-pass loudnorm before upload:
  [cutting](../../ffmpeg/cutting-and-stream-copy.md),
  [loudnorm](../../ffmpeg/audio-loudness.md).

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

## Advanced methods

- Retention reading. Open the audience retention report (see
  [retention analytics](../frameworks/retention-analytics.md)) and
  mark three points per video: the 30-second value, the first dip and
  the end. Rule: fix the cause of the first dip in the next video, not
  the last. Start with the opening that repeats the title. Depart when
  the video is under a minute, where the curve is a Short's. Trap:
  comparing a 3-minute explainer with a 20-minute tour.
- Thumbnail and title test. Change one element at a time and wait for
  a full week of impressions before reading click-through; judge it
  against the channel's own median for the same format [judgment].
  Trap: re-uploading the thumbnail daily hits the upload limit and
  resets the read.
- Chapters as search surface. Name each chapter with the phrase a
  viewer would type, in the language they type it, because chapter
  titles show in the player and the transcript. [S12002]
- Live as two products. Plan the 16:9 stream for the room and a
  9:16 layout for the feed; pick one hero framing that survives a
  centre crop, or pay for the second stream key. [S12005]
- Shorts counting. Report "views" and "engaged views" apart: the
  first counts every start or replay, the second is the old rule. [S12000]

## Choosing

- Search-led service (clinic, school, property): long-form with
  chapters. Not Shorts: they reach strangers, not the buyer who types
  a question.
- Launch or event inside a week: Shorts plus a vertical live. Not
  long-form: it needs weeks to rank.
- Talk, panel or podcast: one long video, chapters, three clips as
  Shorts. Not Shorts only: the search value is lost.
- Sensitive topic or a wave of abuse: Hold all, blocked words, hold
  links. Not None or Basic: the first insult shows before anyone looks.
- Live from an event with a team: an encoder and two stream keys. Not
  phone live: it cannot send a separate vertical layout.
- One person, no team: one long-form a month, no Shorts. Weekly Shorts
  alone burn the hours without a sale.

## Quality gate

Pre-publish checklist plus title, thumbnail, captions, end screen.

## Failure modes

- Landscape clips posted as Shorts with black bars: shoot vertical.
- A 16:9 thumbnail on a vertical video: the feed shows a crop; test
  the 4:5 crop before upload. [S12001]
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
