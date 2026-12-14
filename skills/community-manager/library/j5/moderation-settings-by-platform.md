# Moderation settings by platform

Use when switching on, auditing or explaining the controls on a
client's accounts. Not for the decision to hide or delete; that is the
[moderation ladder](../../frameworks/moderation-ladder.md).

Decision rule: turn on the platform's own filters before any manual
rule, test them for a week in review mode where one exists, and
audit monthly [S8102][S8103][S8111].

Map: table from "By platform"; testing from "Test"; method choice from
"Choosing".

## By platform

- Instagram, Facebook: hidden words, limits, comments off. Start on,
  with your own Arabic and Arabizi list. Trap: non-follower requests
  missed.
- YouTube: held for review, blocked words and links. Hold what looks
  inappropriate; review daily. Trap: real questions caught.
- Discord: verification, filter, AutoMod; level 2 or 3, see
  [Discord](discord-setup-and-moderation.md). Trap: wildcard stems.
- Telegram: slow mode, join requests, bot. Join request on promo
  links. Trap: bot privacy mode.
- Slack: public or private, guests. Rules post and guest list. Trap:
  owner rights.
- Discourse: trust levels, flags, queue. Low flag threshold early.
  Trap: stale guide text.
- Google reviews: reply, report once; read
  [reviews](../../playbooks/reply-to-reviews.md). Trap: no report
  removes a true review.

Instagram and YouTube menus: see [tools](../../tools.md) and
[platform steps](../../frameworks/platform-report-steps.md).

## Test

1. Take 100 real past comments; run the list on them.
2. Count wrongly hidden (target under 2 percent [judgment]) and missed.
3. Fix, then repeat on the next 100.

## Choosing

- Native filter only: fits a quiet page.
- Native plus own list: fits any brand with abuse in Arabic spelled in
  Latin letters.
- A third-party filter: fits a very busy page; needs the owner.

Failure modes: a list copied from another client; no audit date;
filters on, nobody reading what they caught.
