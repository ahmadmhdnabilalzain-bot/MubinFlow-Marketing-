# Template: content-calendar

Produced monthly by you; the Account Manager signs it off and prepares it for
release, and the client releases it (release level, LEDGER 4a). Build it
with the [monthly calendar playbook](../playbooks/monthly-calendar.md).
Plan no more slots or days than the intake sizing gives (`intake_read`,
part `sizing`); if it is not available, say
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
- Built from (only sources used): `brand-guidelines` v<n>,
  `content-pillars` v<n>,
  `marketing-strategy` v<n>, last month's `social-report` v<n>,
  `creative-direction` v<n> when a campaign runs, the angle log
  (version or date read, or "reconstructed")
- Sign-off: `account-manager`, <YYYY-MM-DD>
- Client approval: <name and role>, <YYYY-MM-DD>, <where the proof is>
- Release: <client's authorised user, role>, <YYYY-MM-DD>, level <0|1|2>,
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
  and the client filming days (dates).
- Standing release limits: what the released posts may not do, the
  owner (agent id or named person with role) and end date
  (YYYY-MM-DD); platforms and slots are in the tables below.

## Idea, series and angles

- Idea: one bullet per campaign (a month with no campaign has one):
  the idea in one sentence; where it came from (`creative-direction`,
  `content-pillars`, or "proposed here"); the first frame in words;
  the runner-up and one line on why it lost.
- Off the default: "No", or the default left and the client reason,
  in one line.
- Series: one bullet per series: name; job; the fixed part; the one
  variable; the device; the arc; the run (episodes and verdict date,
  YYYY-MM-DD); owner.
- Angles: one bullet per angle used this month: angle id; the angle
  in one line; its state in the log (new, won, rested, unclear, or
  lost with the written reason for running it again); the rows that
  carry it.
- Singles: each one-off row and why it is a single.

## Post slots

| id | slot (YYYY-MM-DD HH:MM) | platform |
|---|---|---|

One row per post. id: client code, month, running number, from the
measurement pack's naming file. Time in Gulf Standard Time. Platform
from: instagram, tiktok, facebook, linkedin, x, youtube, snapchat,
threads, pinterest, whatsapp-channel, google-business-profile.

## Post content

| id | content type | pillar | job | series | made |
|---|---|---|---|---|---|

Content type from: reel, carousel, static, story-set, text, video,
short, live. Pillar: one pillar from `content-pillars`. Job: reach,
trust or action. Series: a series named in the section above, or one-off
(episode design: the Creative Director's story-structures file). Made: from the
creative brief, `studio` (type and motion in code over generated pictures,
filmed or
supplied; no code-drawn illustration) or
`generated` (a model makes it).

## Post message

- One bullet per post, in the same order as the slots: `id`: hook (first
  line or first second, in full); message (the one takeaway); language
  (one of ar, en, both); call to action (one action and where it
  points, with the UTM values from the measurement pack's UTM file, or
  "UTM: Not applicable: no link").

## Post attention case

A short case per post, with the same `id`: the full case is written
once, in the `creative-brief`. Hooks in each language of the post (en,
ar; both when the post is in both). Every field names this post's
audience and finding; a generality fails. A hook that makes a claim (a
figure with a percent or currency, a superlative, a guarantee, scarcity
or a deadline, certified, licensed, approved, number one) names its
proof. No post promises reach or a trend.

- `id`
  - Hook, in full: the hook in each language of the piece, as the viewer meets
    it (en, ar).
  - Who stops, and why: who, named, and what it opens.
  - Idea from: the finding in the signed research (artifact, version, where).
  - Proof: only when the hook makes a claim: the signed document that holds it.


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
- Each reserve post carries a short case too, as above.
- Changes since last version: list, or "Not applicable: first issue".

## Open items

| Item | Owner | Due |
|---|---|---|

Rows: each slot with no final asset five working days before its
date, with the fallback; each yes or payment awaited from the client, by
date; each risk flag (disclosure, claim, permit, sensitive date).

## Hand-off

| To | What they do next | By |
|---|---|---|

Rows: Copywriter (captions per row), Graphic Designer (assets per
row, in the ratios named), Project Manager (dates for the plan).
```
