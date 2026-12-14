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

## Defaults read 2026-12-14

- Instagram: hide-unwanted-comments is on by default; message-request
  hiding is off; hidden comments still count in the total; Restrict
  shows a person's comments only to them until approved. [S12020]
  [S12021]
- YouTube: None, Basic, Strict or Hold all per video; held items stay
  60 days; links and blocked words are channel-wide; approved users skip
  every filter. [S12006]
- TikTok: bulk delete up to 100 comments; blocking removes a person's
  view of your videos and messages. [S12022]
- Instagram, read in full again: hand-hide is mobile only and own posts
  only; the custom list is comma-separated; spam folder spares accounts
  you already connect with; restrict sends a chat to Message Requests.
  [S19300][S19301][S19302]
- Google reviews: a report ends as Decision pending, no violation or
  Escalated; one appeal, up to 10 reviews; replies are checked first
  (usually 10 minutes, up to 30 days). [S19303][S19306]
- WhatsApp: block with optional report; a report sends up to five last
  messages; a group is left, not blocked. [S19305]
- Discord: verification, AutoMod limits (word lists English only) and
  the 1,000-term cap, read in [Discord](discord-setup-and-moderation.md)
  [S19800][S19801]. Telegram: [S19806]. Slack: [S19804][S19805].
  Discourse: [S19802][S19803]; see each file.
- Facebook Page help (hide, ban, profanity filter) answered "page isn't
  available" on 2026-12-14 [S19307] and again [S19808]: its settings
  stay [unverified].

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
