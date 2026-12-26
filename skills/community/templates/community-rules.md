# Template: community-rules

> Part of the ads management service (LEDGER 4uo), not content creation.

Produced by you for each client and revised each quarter. The Account
Manager signs it off, the Arabic Editor reviews it, the client's named
approver approves it and releases it. When the client has
chosen that the agents reply, the released rules are the standing
release `reply-rules` for the reply classes they list. Build it with the
[write the rules playbook](../playbooks/write-community-rules.md), check
it with the [rules review](../checklists/community-rules-review.md).

```
# Community rules (`community-rules`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `social-media-manager`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Built from: `brand-guidelines` v<n>, `arabic-brand-sheet` v<n>,
  `marketing-strategy` v<n>
- Reviews: `arabic-editor`, <YYYY-MM-DD>, <agree | change | object>
- Sign-off: `account-manager`, <YYYY-MM-DD>
- Client approval: <name and role>, <YYYY-MM-DD>, <where the proof is>
- Release: <client approver's name and role>, <YYYY-MM-DD>, level <0|1|2>,
  standing release `reply-rules` when one covers it

## Scope and voice

- Who handles replies: the client, or the agents inside these rules (the
  client's choice, the date, where recorded).
- Channels and languages covered; what happens to any other language.
- The client's own duty hours in Gulf Standard Time, cover, public holidays,
  Ramadan hours.
- Brand voice: tone pair, three words to use, three to avoid, Arabic
  register from the brand sheet.
- Approved holding lines in the client's languages for every platform in
  scope, built from [holding lines](../frameworks/holding-lines.md),
  reviewed by the Arabic Editor, with a "by" hour in Gulf time.
- Out-of-hours route per platform and the night alert cover, from
  [out-of-hours cover](../frameworks/out-of-hours-and-night-cover.md).
- Holding statement owner for a level 3 or 4 incident.

## Response matrix

| type | handler | window | reply pattern |
|---|---|---|---|

One row per intent class. Handler: machine, machine drafts and the client
sends, me, client contact, account manager. Window: a number with its
unit; "any hour" for ours, "duty hours" only for the client's own people.
Pattern: the shape of the reply,
never a fixed text for a complaint. Medical, legal, tax and financial
questions are never a machine row.

## Moderation rules

- Moderation classes: each class the client lists for hide, delete, block
  or report (spam, abuse, personal data, a scam link, a threat), with its
  criteria, a rule number and who may act on it. A class not listed here is
  never moderated alone.
- Keyword filter lists: Arabic, English and transliterated terms.
- Keyword review date: YYYY-MM-DD.

## Escalation paths

| level | who | route | deadline |
|---|---|---|---|

Levels 1 to 4 as in the escalation speed framework: a named person's
role, an alert route (app and e-mail) and a deadline each, and the out-of-hours
rule.

- Early review trigger: the incident level that reopens these rules.

## Machine boundaries

- Reply classes the machine may send alone (only when the client chose
  agent replies): one line per class: its name, what it sends, its limits,
  owner (an agent id or a named person with role) and end date.
- What it never does: argue, give medical, legal, tax or financial
  advice, judge a matter of law, promise outcomes or money, answer a
  complaint with a template, message anyone who did not write first.
- Automation disclosure: how an automated reply says a person follows
  up, and each platform's window rule.
- Safe stop, who may stop: the agent that owns the channel.
- Safe stop, how it is logged: where, and who is told at once.

## Open items

| Item | Owner | Due |
|---|---|---|

Rows: each reply class not yet agreed, each keyword review, the
quarterly review date, each FAQ line still to be dated. Your own next
step, carrying the FAQ lines and pinned comments into posts, goes here.

## Hand-off

| To | What they do next | By |
|---|---|---|

Rows:
- `account-manager`: prepare the rules for release.

```
