# Playbook: moderate spam, abuse and impersonation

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
