# Template: engagement-log

> Part of the ads management service (LEDGER 4uo), not content creation.

Produced by you on every shift and closed each week. It records every
reply, hide, block, report and hand-up so that another person can
rebuild what happened and the Account Manager and the Marketing Analyst
can read the week. Use it with the
[log and measure playbook](../playbooks/log-and-measure.md) and the
[log review](../checklists/engagement-log-review.md). Store personal
details in the client's system, never here.

```
# Engagement log (`engagement-log`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `social-media-manager`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Sign-off: `account-manager`, <YYYY-MM-DD>
- Built from: `community-rules` v<n>

## Items handled

| log id | received | platform | type | handler |
|---|---|---|---|---|

One row per item, written when it is handled. Log id: client code, month,
running number. Received: YYYY-MM-DD HH:MM Gulf Standard Time, as the
platform shows it. Platform: instagram, facebook, tiktok, youtube,
linkedin, x, gbp, whatsapp. Type: an intent class named in the
community rules. Handler: machine, me, client, account-manager. No
author names or handles in any row.

## Actions and responses

| log id | action | first response (minutes) | window (minutes) |
|---|---|---|---|

Action: replied, hidden, deleted, blocked, reported, escalated, ignored
with reason (one or more, comma separated). First response: minutes from
the platform's time to the reply that answered or named a person and a
time; an automatic acknowledgement does not count for a complaint or an
emergency. Window: the class window from the rules, in minutes.
Moderation actions carry the rule number in the reason.

## Escalations

| log id | to | route | time | outcome |
|---|---|---|---|---|

Rows only for items sent to a person: their role, the route (app
alert, e-mail, message), the time of the hand-up in Gulf Standard Time, and the
outcome in one line with its time. Level 3 and 4 rows also say who said
"mine" and when.

## Weekly summary

- Total items; counts per type; counts per handler; share inside
  window.
- Median and 90th percentile first-response time, in minutes, overall
  and for complaints.
- Escalations: number, levels, average time to resolution.
- Moderation: hides, deletes, blocks, reports per 100 comments.
- Three lines of reading: the worst thread, what changed, what next.

Every number recomputes from the rows above; a sample under 30 items is
labelled indicative and shows counts, not percentages.

## Open items

| Item | Owner | Due |
|---|---|---|

Rows: each escalation still open, each rule to add or retire, each FAQ
line to write, each question that should become content (with its count).
Your own next step, the ideas and FAQ lines for the calendar, goes here.

## Hand-off

| To | What they do next | By |
|---|---|---|

Rows:
- `account-manager`: the escalations that need a person.
- `marketing-analyst`: read the weekly summary.

```
