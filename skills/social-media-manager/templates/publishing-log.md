# Publishing log (`publishing-log`)

- Client: <client>
- Version: v<n>, <YYYY-MM-DD>
- Author: `social-media-manager`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Built from: `content-calendar` v<n>, `copy-deliverable`,
  `design-deliverable`

Artifact id `publishing-log`. Produced by you after every publication;
no sign-off step. One entry per post per platform. It is the evidence
that the post matched its approval. Use it with the
[schedule and publish playbook](../playbooks/schedule-and-publish.md).

## Entry fields

- `log id` and `calendar id`: link to the planned post.
- `platform` and `account`: handle, not the person who posted.
- `published at`: local time, and `planned at` for comparison.
- `method`: native scheduler, third-party tool, API, manual.
- `format and length`: reel 24 s, carousel 8 slides, static, text.
- `caption`: final text as published, each language.
- `tags and mentions`: hashtags, tagged accounts, collaborators.
- `link and tracking`: destination, UTM values from the measurement
  pack's UTM convention, link-in-bio slot.
- `assets`: file names or design ids; cover frame; alt text yes or no.
- `disclosures`: paid partnership label, AI label, permit reference.
- `approvals`: names and dates of each sign-off, pointing to records.
- `live URL`: the post address.
- `30-minute check`: pass or fail, with what was fixed.
- `deviations`: anything that differs from the approved version, and
  who agreed.
- `first-24-hours reading`: reach, views, saves, comments, link clicks
  at the agreed times; no interpretation here.

## Rules for the log

- Write the entry within one working day of publication.
- A failed publish gets an entry too, with cause and the retry time.
- Edits after publication are logged with time and reason.

## Open items

| Item | Owner | Due |
|---|---|---|
| Failed publish: cause and retry time | <owner> | <date> |
| Edit after publication: time and reason | <owner> | <date> |

Rows to write: risks, decisions still open and dependencies; one row
each, with a named owner and a date.

## Hand-off

| To | What they do next | By |
|---|---|---|
| Marketing Analyst | Read the log for attribution | <date> |
