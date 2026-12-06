# Template: content-calendar

Produced monthly by you; the Account Manager signs it off and prepares it for
release, and a person releases it. Build it with the [monthly calendar
playbook](../playbooks/monthly-calendar.md). Plan no more slots or days than the
intake sizing gives (`intake_read`, part `sizing`); if it is not available, say
so in the header and ask through the Account Manager. One calendar per client
per month; one row per planned post, with the same `id` in every table.
Consumers read: the Copywriter and Graphic Designer read Post content and Post
assets; the Project Manager reads Post slots and Post assets.

```
# Content calendar (`content-calendar`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `social-media-manager`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Built from: `brand-guidelines` v<n>, `content-pillars` v<n>,
  `marketing-strategy` v<n>, last month's `social-report` v<n>
- Sign-off: `account-manager`, <YYYY-MM-DD>
- Client approval: <name and role>, <YYYY-MM-DD>, <where the proof is>
- Release: <person's name and role>, <YYYY-MM-DD>, level <0|1|2>,
  standing release `released-content-calendar` when one covers it

## Calendar header

- Month: YYYY-MM.
- Goal of the month: one sentence from the strategy KPI it serves.
- Platforms and cadence: one line per platform: posts per week and
  the usual slot times in Gulf Standard Time (HH:MM).
- Pillar mix target: percentage per pillar; they sum to 100.
- Calendar moments: one bullet per dated moment: the moment, its date
  (moving dates say "estimate"), the action (post, adapt, stay silent)
  and why, with source tags.
- Capacity: assets the Graphic Designer and Copywriter can deliver,
  and the shoot days (dates).
- Standing release limits: what the released posts may not do, the
  owner (agent id or named person with role) and end date
  (YYYY-MM-DD); platforms and slots are in the tables below.

## Post slots

| id | slot (YYYY-MM-DD HH:MM) | platform |
|---|---|---|

One row per post. id: client code, month, running number, from the
measurement pack's naming file. Time in Gulf Standard Time. Platform
from: instagram, tiktok, facebook, linkedin, x, youtube, snapchat,
threads, pinterest, whatsapp-channel, google-business-profile.

## Post content

| id | content type | pillar | job | series |
|---|---|---|---|---|

Content type from: reel, carousel, static, story-set, text, video,
short, live. Pillar: one pillar from `content-pillars`. Job: reach,
trust or action. Series: series name or one-off.

## Post message

- One bullet per post, in the same order as the slots: `id`: hook (first
  line or first second, in full); message (the one takeaway); language
  (one of ar, en, both); call to action (one action and where it
  points, with the UTM values from the measurement pack's UTM file, or
  "UTM: Not applicable: no link").

## Post attention case

One block per post, with the same `id`. Every field names this post's
audience, tension and asset; a generality ("engaging content about our
services") fails the review. A post promises no reach and no trend.

- `id`
  - Hook, in full: the first line, first frame or first two seconds, as the
    viewer meets it.
  - Who stops, and why: who, named; it opens a tension, question, surprise,
    stake or use: which, named.
  - Why they stay: what holds them to the end. They take away: the one thing
    remembered.
  - Share: the reason to send it on, or "none: <why>". Save: the reason to keep
    it, or "none: <why>". Comment: what they are asked or given to say, or
    "none: <why>".
  - Idea from: the finding in the signed research or competitor study (by
    reference). Competitors post: what the named ones post. This is not: that.
  - Pattern: one named in the hooks file. Brand asset: the guidelines' asset
    that makes it this client's.

## Post assets and approvals

| id | asset ids | publish status | client approval |
|---|---|---|---|

Asset ids: file names by the measurement pack's naming file. Publish
status from: planned, brief sent, in design, in copy, final,
scheduled, published, pulled. Client approval: the approver's name and
role, or "none needed".

## Reserve posts

- Reserve post ids and one-line descriptions: at least two evergreen
  posts the client has approved, ready to fill a gap.
- Changes since last version: list, or "Not applicable: first issue".

## Open items

| Item | Owner | Due |
|---|---|---|

Rows: each slot with no final asset five working days before its
date, with the fallback; each decision needed from the client, by
date; each risk flag (disclosure, claim, permit, sensitive date).

## Hand-off

| To | What they do next | By |
|---|---|---|

Rows: Copywriter (captions per row), Graphic Designer (assets per
row, in the ratios named), Project Manager (dates for the plan).
```
