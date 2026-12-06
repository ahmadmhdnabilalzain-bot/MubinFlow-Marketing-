# Engagement log (`engagement-log`)

- Client: <client>
- Version: v<n>, <YYYY-MM-DD>
- Author: `social-media-manager`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Built from: `community-rules` v<n>

Artifact id `engagement-log`. Produced by you on every shift; no
sign-off step. It records replies, hides, blocks and escalations so
that another person can reconstruct what happened. Use it with the
[community management playbook](../playbooks/community-management.md).

## Entry fields

- `log id`, `date and time received`, `platform`, `post or thread`.
- `type`: one of the types in `community-rules`.
- `author`: handle only; no personal data beyond the handle unless a
  case needs it, and then store it in the client's system, not here.
- `language and sentiment`: Arabic, English, other; positive, neutral,
  negative, hostile.
- `handled by`: machine, you, client contact, Account Manager.
- `action`: replied, hidden, deleted, blocked, reported, escalated,
  ignored with reason.
- `reply text`: as sent.
- `time to first response`: minutes, against the rule's window.
- `escalation`: to whom, how, time, outcome.
- `resolution`: closed, open with owner and date, moved to private.
- `learning`: new question, new rule needed, content idea, or none.

## Weekly summary block

- Counts per type and per handler; share inside window.
- Median and 90th percentile first-response time.
- Escalations: number, level, average time to resolution.
- Rules to add or change; questions that should become content.

## Open items

| Item | Owner | Due |
|---|---|---|
| Open escalation with owner and date | <owner> | <date> |
| Rule to add or change | <owner> | <date> |

Rows to write: risks, decisions still open and dependencies; one row
each, with a named owner and a date.

## Hand-off

| To | What they do next | By |
|---|---|---|
| Account Manager | Escalations that need a person | <date> |
| Marketing Analyst | Read the weekly summary | <date> |
