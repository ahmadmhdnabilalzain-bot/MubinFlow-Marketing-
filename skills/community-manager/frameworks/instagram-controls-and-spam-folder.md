# Instagram controls: comments, Hidden Words and the spam folder

> Part of the ads management service (LEDGER 4uo), not content creation.

## When to use

Use when writing or reviewing the moderation rules for an Instagram
account and when a lead may be hiding in message requests. It states
what the platform controls do; the rungs of action are in the
[moderation ladder](moderation-ladder.md).

## What the platform gives

- Hide unwanted comments: an automatic filter for likely abusive words,
  phrases and emojis, on by default for every account (page read
  2026-12-14); Hide unwanted message requests, which sends likely scams
  to the spam folder, is off by default and not supported on the web.
  Teen accounts get both on, and under-16s need a parent's approval to
  change them. Hidden Words: a custom list of words, phrases, numbers
  and emojis, comma-separated. [S37]
- Who can comment: everyone, followers, people you follow, or off for
  posts, reels and stories. [S37]
- A hidden comment still counts in the total and the author is not
  told, so a rising comment count can hide a high hide rate. [S37]
- Message requests that look offensive, unwanted or spam go to a
  separate Spam folder; no notification. Reports are anonymous. [S38]
  Read again 2026-12-14: path is Messages, requests, Spam; Delete all
  clears the folder; Accept moves a thread to the main inbox; accounts
  already connected to you are never hidden, whatever the words; the
  report is anonymous except for intellectual property. [S19301]
- Hide by hand: your own posts only, in the iOS or Android app only; the
  commenter is not told. The custom list is comma-separated. [S19300]
- Restrict: the person's new comments show only to them until you
  Approve; their chat moves to Message Requests; you get no alerts from
  them. [S19302]

Test every new Hidden Words list with the
[filter test](../playbooks/test-a-keyword-filter.md) before it is set;
a comment on a collab post is hidden by its owner only
([collab and Live](collab-and-live-comments.md)).

## How to set them

1. Build the Hidden Words list from the community rules in Arabic,
   English and transliterated spellings, plus the client's competitor
   names only if the rules say so. Done when each term traces to a
   rule number.
2. Review the Spam folder each shift; move genuine enquiries to the
   main inbox and log them as leads
   ([messages to leads](../playbooks/turn-messages-into-leads.md)).
3. Review wrongly hidden items weekly; retire a term that catches
   honest criticism.
4. Record the settings and the date in the log.

## Decision points

- A comment total looks healthy but replies are few: check hidden
  count before reporting.
- Teen audience: stricter defaults apply on their side; keep tone and
  claims age-safe. [S39]

## Failure modes

- Filters set once and forgotten: slang and new scams slip through.
- A genuine complaint lost in the Spam folder: check each shift.
- Hand-hiding on a desktop: the step exists only in the mobile app, so
  a rota that says "hide from the laptop" fails. [S19300]
- Restricting someone you meant to block: they keep posting, unseen by
  others, and keep messaging into Message Requests. [S19302]

## Choosing

- A brand with a hostile audience or a launch: Hidden Words seeded from
  past hidden comments, plus message-request filtering. Not defaults
  alone: the message-request filter is off until switched on.
- A lead-heavy account (clinic, property): switch message-request
  hiding on only with a Spam folder check each shift. Not unattended: a
  real enquiry can sit in spam.
- A heckler who is also a customer: restrict, so their new comments show
  only to them until approved. Not block. [S12021]
- A report on comments: say the hidden count with the total. Not the
  total alone: hidden comments still count in it.
