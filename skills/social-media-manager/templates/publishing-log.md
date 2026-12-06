# Template: publishing-log

Produced by you after every publication. One row per post per
platform; it is the evidence that the post matched its sign-off and
release. Use it with the
[schedule and publish playbook](../playbooks/schedule-and-publish.md).
The Marketing Analyst reads Reading and Tracking.

```
# Publishing log (`publishing-log`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `social-media-manager`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Built from: `content-calendar` v<n>, `copy-deliverable` v<n>,
  `design-deliverable` v<n>

## Published posts

| log id | calendar id | platform | planned | published |
|---|---|---|---|---|

Times as YYYY-MM-DD HH:MM Gulf Standard Time. Log id from the
measurement pack's naming file. Write the row within one working day.

## Content as published

| log id | format and length | assets | caption languages |
|---|---|---|---|

Assets: file names by the naming file. Caption languages: ar, en or
both; the caption text itself is kept with the asset.

## Tracking

- One bullet per log id: `log id`: UTM values (source, medium,
  campaign, content) from the measurement pack's UTM file; the
  link-in-bio slot number.

## Sign-off and release

| log id | sign-off | client approval | release |
|---|---|---|---|

Sign-off: agent id and date. Client approval: role, date, proof.
Release: a person's role and date, or the standing release name.

## Checks

| log id | 30-minute check | deviations |
|---|---|---|

Check: pass or fail, and what was fixed. Deviations from the approved
version and who agreed.

## Reading

| log id | reach | views | saves | comments | link taps |
|---|---|---|---|---|---|

First 24 hours, from the platform's insights; no interpretation.

## Open items

| Item | Owner | Due |
|---|---|---|

Rows: each failed publish with cause and retry time; each edit after
publication with time and reason.

## Hand-off

| To | What they do next | By |
|---|---|---|

Row: Marketing Analyst (read the log for attribution).
```
