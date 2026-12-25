# Filter lists by platform: building and testing a blocked-words list

Use when a client's page needs a word list in a platform's own filter
and the list must work in Arabic, English and Arabizi. Not for the
switches themselves (see
[moderation settings](../j5/moderation-settings-by-platform.md)) or the
decision to hide (see the [ladder](../../frameworks/moderation-ladder.md)).

Decision rule: a list is a tool for a known harm. Write the harm
first (abuse, spam, scam, rival promotion, personal data), then the
words. A list with no stated harm grows until it hides real questions.

Map: build from "Build"; Arabic from "Arabic spellings"; platforms from "By
platform"; testing from "Test"; choice from "Choosing". The platforms' own
menus and list limits were not read as text this session [S11003]
[unverified]; open the admin screen, read the limit shown, and note it in the
log.

## Build

1. One list per harm, named, with an owner and a review date.
2. Seed with the words seen in the last 100 hidden items in the
   engagement log, not with a list copied from another client.
3. Add stems only where the platform's filter matches inside words and
   you have tested the false hits; otherwise list whole words.
4. Keep a second list of words that must never be hidden (the brand's
   product names, the clinic's treatment names, "refund", "delivery").
   Check each new entry against it.
5. Phone numbers, links and the words "DM me", "WhatsApp me" go on the
   spam list where the platform allows; a real customer's own number in a
   complaint should be hidden for privacy by hand, not by list.

## Arabic spellings

The same word is written many ways; a list must hold the ones that
occur [judgment].
- Alef forms (ا أ إ آ), ta marbuta and ha (ة ه), ya and alef maqsura
  (ي ى).
- Diacritics (tashkeel) and the stretching letter tatweel (ـ) inserted
  inside a word to dodge a filter.
- Letters or dots broken by spaces, dots or symbols, and Latin
  letters standing in for Arabic ones.
- Arabizi: digits for letters, usually 2 for hamza, 3 for ain, 5 for
  kha, 7 for ha, 9 for qaf or sad; dialect spellings differ by speaker.
  See [Gulf dialect guide](../j5/gulf-dialect-guide.md).
Starting point: list the plain form, the form without diacritics, the
form with tatweel removed and the two commonest Arabizi spellings seen
in the log.

## By platform

- Instagram and Facebook: hidden words and comment controls take a
  custom list; test it in the page's own comment view. Trap: lists are
  per account.
- YouTube: blocked words, links and held-for-review comments; read the
  held queue daily. Trap: real questions caught.
- X: muted and blocked words act on what the account sees, not on
  what others post under it. Read 2026-12-14 [S19809]: a mute hides
  matches from that account's notifications, Home timeline and
  replies only, never from other viewers; it is case-insensitive, a
  word also mutes its hashtag, one entry at a time, for Forever, 24
  hours, 7 days or 30 days. A reply-limit setting was not read; confirm
  before promising removal [judgment].
- TikTok: comment filters and keyword lists on the account's own
  videos. Not read today; confirm the menu before promising [judgment].
- Discord: AutoMod keyword rules in alert mode first; the ready-made
  word lists are English only, so an Arabic list must be your own
  custom rule [S19800] (see
  [Discord](../j5/discord-setup-and-moderation.md)).
- Telegram: bots or admin rules; the filter lives in the bot (see
  [Telegram](../j5/telegram-groups-and-bots.md)).

## Test

1. Run the list on 100 past comments from the log.
2. Count wrongly hidden (under 2 per cent [judgment]) and missed.
3. Review the second list for collisions.
4. Repeat monthly and after any campaign; a sale brings new words.

## Choosing

- Whole words only: fits a quiet page where false hits cost trust.
- Stems: fits a busy page with heavy abuse; needs the weekly review.
- A third-party filter tool: fits a very busy page; needs the owner.
- No list, manual only: fits under about 30 items a week
  [judgment].

## Failure modes

- A list copied from another client. Detect: words the audience
  never uses.
- A word hiding the brand's own product. Detect: the never-hide list
  catches it.
- No review date. Detect: the list is older than a quarter.
