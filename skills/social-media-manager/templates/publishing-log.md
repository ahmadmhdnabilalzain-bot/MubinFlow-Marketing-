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
- Built from (only sources used): `content-calendar` v<n>,
  `copy-deliverable` v<n>, `design-deliverable` v<n>
- Sign-off: `operations-manager`, <YYYY-MM-DD>

## Published posts

- One bullet per post: `log id` (from the measurement pack's naming
  file); calendar id; platform; planned YYYY-MM-DD HH:MM; published
  YYYY-MM-DD HH:MM; method (native scheduler, tool name or by hand).
  Gulf Standard Time. Write it within one working day.

## Content as published

| log id | format and length | assets | caption languages |
|---|---|---|---|

Format and length: reel or video in seconds, carousel or story set in
slides. Assets: file names by the naming file. Caption languages: ar,
en or both; the caption text is kept with the asset.

## Tracking

- One bullet per log id: `log id`: the link, UTM values (source,
  medium, campaign, content) from the measurement pack's UTM file, and
  the link-in-bio slot number; or "Not applicable: no link".

## Sign-off and release

- One bullet per log id: sign-off (agent id, YYYY-MM-DD); client
  approval (name, role, YYYY-MM-DD, where the proof is); release (level
  and, where one covers the post, the standing release id).

## Checks

- One bullet per log id: 30-minute check, pass or fail, and what was
  fixed; deviations from the approved version and who agreed (agent id
  or named person with role), or "none".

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
