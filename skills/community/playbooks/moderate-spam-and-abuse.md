# Playbook: moderate spam, abuse and impersonation

> Part of the ads management service (LEDGER 4uo), not content creation.

## Trigger

Links, scams, copied comments, competitor adverts, insults, baiting,
personal data about others, a fake account using the client's name.

## Inputs

`community-rules` (moderation rules, keyword lists, who may act), the
[moderation ladder](../frameworks/moderation-ladder.md), the platform's
filters, the log's hide history for the account.

## Steps

1. Read the comment and the thread above it. Done when you can state in
   one line whether it is spam, abuse, a complaint with abuse in it, or
   honest criticism.
2. Match it to a written rule. No rule, no action: reply once or hand up
   instead. Done when the rule number is in your note.
3. Capture the evidence first for anything you will delete, block or
   report: screenshot with time, handle, link. Done when the file is in
   the client's system.
4. Act at the lowest rung that works: hide before delete, delete before
   block. Done when the action shows on the platform and the comment is
   no longer visible to others.
5. For impersonation, report to the platform at once, tell the Account
   Manager, and put one line on the client's real page saying which
   account is real; do not engage the fake. Done when the report
   reference is logged.
6. For a scam link, hide, report, and warn nobody by name; if it asks for
   money or a card, tell the Account Manager the same hour. A customer
   who already paid a fake account: level 4; a private line that the
   client never asks for payment by message and that they should tell
   their bank and the police route the client names; no refund or blame
   in public. The client releases any public notice (release level, LEDGER 4a).
6a. Named cases to hide and report, never join: DMs or comments selling
   followers or likes, "engagement group" invitations, follow-for-follow
   chains, and bots that reply with links. Log the rule and the account.
   [S36]
7. For a pattern (three hides from one account in 30 days), block per
   the rules and log the three rows. Done when the block is logged
   with the earlier hides.
8. Review what the filters caught, weekly. Done when wrongly caught
   comments are restored and the rule changed.
9. Before any new or changed keyword list goes live, run the
   [filter test](test-a-keyword-filter.md). Done when plural, suffix,
   exception and exact-match checks have a logged result.
10. On a post another account owns, or during a Live, check
   [collab and Live comments](../frameworks/collab-and-live-comments.md)
   first: you may not hide or reply there. Done when the owner or the
   allowed action is named.

## Decision points

- Abuse beside a real complaint: a platform cannot hide part of a
  comment. Answer the complaint; hide only if the abuse breaks a written
  rule, and send a private note saying why.
- A competitor's honest question: answer facts; do not hide.
- A threat: do not hide until evidence is kept; level 4 at once.
- Content about religion, the state or rulers: hide on sight, no reply,
  Account Manager the same hour; see
  [matters of law](../frameworks/matters-of-law.md).
- Spam from a customer's hacked account: hide, message the account
  privately to say it may be compromised.
- A person asks why their comment is hidden: say which rule, politely,
  once, and offer the private route.

## Platform controls (read 2026-12-14)

- YouTube: per video, comments None, Basic, Strict or Hold all; held
  comments wait in Studio up to 60 days. Blocked words (matching or
  close matches) and "hold comments with links" are channel-wide;
  approved users bypass every filter; hidden users also lose clips.
  Subscribers-only commenting is per video, with a minimum
  subscription time. [S12006]
- Google reviews: the report route and the grounds are in
  [reply to reviews](reply-to-reviews.md). [S12009][S12010]
- Instagram: "Hide unwanted comments" is on by default; "Hide unwanted
  message requests" (to the spam folder) is off by default. Hidden Words
  takes words, phrases, numbers and emojis; a manual hide works only on
  your own posts, from the app, and the author is not told. Hidden
  comments still count in the total. Restrict shows a person's new
  comments only to them until approved, with no notification to you.
  You can also limit who comments: people you follow, followers, both,
  or nobody. [S12020][S12021]
- TikTok: delete in bulk up to 100 comments at once (Filters, or press
  and hold, Manage multiple comments); a prompt may ask a commenter to
  reconsider a comment likely to be inappropriate. Blocking stops the
  person viewing your videos or messaging you. The comment-filter help
  page loaded without content when rendered, so keyword-filter steps
  were not read. [S12022]
- Meta Page and LinkedIn moderation steps were not read for this unit;
  keep them in
  [platform report steps](../frameworks/platform-report-steps.md) and
  [moderation settings](../library/j5/moderation-settings-by-platform.md)
  and re-read on the day.

## Advanced methods

- Rule-first filters. Write the word list from the last 90 days of
  hidden comments, not from guesses; add misspellings and Arabic
  letter variants. Rule: every term has a rule number. Trap: a blocked
  word that is also a product word ("free") hides real questions;
  review the held queue daily for a week after each change.
- Hold before block. For a new spike, switch to Hold all on one
  post for 24 hours, release the honest ones, then go back. Trap: Hold
  all left on silently kills a campaign's comments.
- Approved list. Add staff, the client, partners and known creators so
  filters never hold them. Trap: an approved account that is hacked
  bypasses every filter; remove it the hour you know.
- Pattern clock. Three hides from one account in 30 days is a block;
  one hide from a fresh account with a link is a block at once.

## Choosing

- A scam link under a post: hide, report, log. Not delete: a deleted
  comment cannot be shown as evidence later.
- Heated but honest criticism: reply, do not hide. Not a filter: it
  turns a complaint into a "they delete us" story.
- A launch day flood from a competitor or a giveaway ring: Hold all on
  that post, blocked words after. Not a block per account: the pool is
  too wide.
- A repeat insulter who is also a customer: private note quoting the
  rule, then a block on the third. Not a block at first sight.
- Impersonation: report and tell the Account Manager the same hour. Not
  a public fight with the fake.

## Quality gate

Every action has a rule number, evidence for deletions, and a log row;
no criticism removed for being critical.

## Failure modes

- Rule drift: the list hides the word "free" under a giveaway.
- A hidden comment becomes a screenshot story: the rule was not
  written down.
- Block of a customer mid-complaint.

## Effort

Half a minute per spam item; five minutes per pattern or impersonation.
