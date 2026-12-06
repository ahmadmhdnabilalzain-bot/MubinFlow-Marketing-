# Template: engagement-log

Produced by you on every shift. It records replies, hides, blocks and
escalations so that another person can reconstruct what happened. Use
it with the
[community management playbook](../playbooks/community-management.md).
Store personal details in the client's system, not here.

```
# Engagement log (`engagement-log`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `social-media-manager`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Built from: `community-rules` v<n>

## Items handled

| log id | received | platform | type | handler |
|---|---|---|---|---|

Received as YYYY-MM-DD HH:MM Gulf Standard Time. Type from the
community rules. Handler from: machine, me, client contact, account
manager. Author handle only, in the row notes if needed.

## Actions and responses

| log id | action | first response (minutes) | window (minutes) |
|---|---|---|---|

Action from: replied, hidden, deleted, blocked, reported, escalated,
ignored with reason. Reply text is kept with the log id.

## Escalations

| log id | to | route | time | outcome |
|---|---|---|---|---|

Rows only for items sent to a person: role, how, time, result.

## Weekly summary

- Counts per type and per handler; share inside window.
- Median and 90th percentile first-response time, in minutes.
- Escalations: number, level, average time to resolution.

## Open items

| Item | Owner | Due |
|---|---|---|

Rows: each escalation still open, each rule to add or change, each
question that should become content.

## Hand-off

| To | What they do next | By |
|---|---|---|

Rows:
- Account Manager: escalations that need a person.
- Marketing Analyst: read the weekly summary.
```
