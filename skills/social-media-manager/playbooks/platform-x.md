# Playbook: X

Verified: 2026-12-06

## Trigger

A client needs real-time news, customer service or a media and
government audience on X, or already has an active account.

## Inputs

`content-pillars`, service hours, the community rules, a named
spokesperson for sensitive topics.

## Facts to plan with

- A standard post is 280 characters with up to four photos, a GIF or
  a video; longer posts need a Premium subscription. [S33]
- The desktop composer schedules posts; the source label shows the
  third-party client used. [S33]
- The API is pay-per-use: reading a post costs $0.005 and creating one
  $0.015, or $0.200 if it carries a URL, with a cap of 3 million
  post reads a month. [S34][S35] Check the pricing page before any
  build; it has changed more than once.

## The hook on X

Not found: X's own advertiser pages returned access errors when read
(11 Dec 2026), so this pack states no X figure for video openings.
What holds from the facts above [judgment]: the first line of a post
is the hook and must stand alone inside 280 characters; a video needs
its subject in frame one and captions, because feeds autoplay; one
idea per post; no link in the hook post unless the click is the goal.
Check X's current video ad guidance before quoting a number.

## Steps

1. Decide the role: broadcast, service, or listen only. Done when one
   role is written in the platform strategy.
2. Set cadence: one to two posts a day for news-led clients, three a
   week otherwise [judgment]. Done when the calendar shows it.
3. Write one idea per post; keep links in the main post only if the
   click is the goal, because a link costs more through the API. [S34]
4. Handle replies by the response matrix; service replies within one
   hour in service hours [judgment].
5. Log posts and replies.

## Automation rules from X

- Allowed: automated broadcast posts, automated replies to users who
  engaged with you, automated replies to DMs. [S36]
- A user must have opted in first (replied to you or messaged you;
  following alone is not enough), the opt-out must be honoured, and
  there is one automated reply or mention per interaction. [S36]
- Replies chosen by keyword search alone are not permitted; AI-powered
  reply bots need X's prior written and explicit approval. [S36]
- Automated likes, automated hiding of replies, posting about
  trending topics by automation, and duplicate posts across accounts
  are prohibited. [S36]
- Automated accounts may carry an "automated" label linked to the
  human-run account. [S37]

## Decision points

- Client wants "auto-reply to anyone mentioning us": decline; use the
  allowed pattern (reply to people who engaged, one reply each) and
  queue the rest for you.
- Crisis on X: safe-stop the schedule first; X moves faster than any
  other network [judgment].

## Quality gate

Pre-publish checklist; no use of a trending hashtag without reading
what it is about.

## Failure modes

- A scheduled post lands in an unfolding tragedy: safe-stop schedules on
  any national or regional incident.
- Engagement rate on X is low on average (0.12% by followers in one
  2025 benchmark [S11]); do not set targets from other networks.

## Effort

Two hours a week for broadcast; service accounts need staffed hours.

## Arabic and dialect: what the platform says (checked 2026-12-11)

- X's guidance on Arabic, dialect or translation: not found. A
  search on 2026-12-11 returned no X Help Centre page; not reached.

No platform gives dialect advice; the dialect choice is ours
(`copywriter` dialect files). Search summaries only; re-read the
official page before quoting. Arabic lines stay `[4cx pending]`.

## Advanced method: the X role test

Before opening or reviving an account, count the client's last 90 days
of mentions and service questions that came from X, and the share of
the audience on X from platform audience data. Fewer than ten service
questions a month and no media or government audience means a listen-
only role, not a posting schedule. A role chosen by this count is
written in the platform strategy and reviewed at 90 days.

## Traps

- Building a reply bot on keyword search: not permitted [S36].
- Counting the API cost per read for a monitoring job and finding the
  3 million read cap after the month closes [S35].
- A link in every post on a metered API budget [S34].
- Treating the automated label as optional for a bot account [S37].
- Using the hook of another platform's video on X without frame-one
  subject and captions.

## Choosing

- A media or government audience, news-led: daily posts and a named
  spokesperson. Not three a week.
- A client with customer questions on X: service role, one-hour
  replies in service hours. Not a broadcast calendar.
- A client with no X audience: listen only. Not an account for
  completeness.
- Automation request: replies to people who engaged, one each, opt-in
  honoured. Not replies to everyone who mentions us.
