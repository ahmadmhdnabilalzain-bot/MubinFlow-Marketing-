# Template: lifecycle-map

Artifact `lifecycle-map`, produced by this role and signed off by the
performance lead. One map per client, versioned, reviewed every quarter
or after any change of offer, channel or CRM. The block below is the
whole structure; an example repeats its headings exactly. The copywriter
reads triggers, segments and timing, the graphic designer reads the
flows and channels, the marketing analyst reads data and tracking.

```
# Lifecycle map (`lifecycle-map`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `crm-email-specialist`
- Status: draft | in review | changes requested | signed off | released
- Built from: `marketing-strategy` v<n>, `measurement-plan` v<n>,
  `access-checklist` v<n>; then exports in plain words
- Sign-off: `performance-lead`, <YYYY-MM-DD>
- Release: <who>, <YYYY-MM-DD>, level <n> | standing release <name>

## Scope
- Business model: one of e-commerce, lead generation, B2B, blend.
- Goal: the one number this map serves, copied from `marketing-strategy`.
- Sendable list: contacts with consent on record, not suppressed, with
  the count, the definition and the date counted.
- Today: what runs now, in one line.

## Stages
| Stage | Entry | Exit | Size |
|---|---|---|---|
- One row per stage: the client's own word, the event or field that
  enters and exits it (with a time-out), and a contact count.
- Owner: the agent id or role that owns each stage's movement.

## Flows
| Flow | Trigger | Steps | Goal |
|---|---|---|---|
- One row per flow: id and name; the exact event and source system;
  number and channel of steps; the goal event.
- Suppression and priority: who never receives it and which flow wins.
- Release gate: audience size above which a person releases the send.
- Standing release: audience, trigger, hours, frequency cap, stop rules,
  owner and end date (YYYY-MM-DD), for flows a person signs once.
- Back-fill: whether existing contacts enter at launch, and the batch size.

## Timing and frequency
- Delays: per flow, in hours or days from the trigger.
- Send hours: the window in Gulf time, per channel.
- Frequency cap: messages a week per contact, flows included.
- Calendar: Ramadan, Eid, month end and peaks that move the timing.

## Segments
- One line per segment: name, rule in field operators, the decision it
  changes, refresh cadence and minimum size for a test.

## Lead scoring
- Fit: criteria with points, total 20.
- Engagement: criteria with points and the decay rule.
- Thresholds and routing: bands, the action for each, and the owner.
- First-touch rule: minutes to first human contact, in working hours.
- Review: date (YYYY-MM-DD) and the won and lost data used.
- Write "Not applicable:" and why when the model has no lead stage.

## Channels and consent
- One line per channel: opt-in source and wording version, record
  location, sender identity, hours, cap, and the hand-over rule.

## Data and tracking
- Fields: created or used, with the consent fields per channel.
- Lead source and UTM: values per the measurement pack.
- Events: each event needed, from which system.
- Ad feedback: outcomes sent to ad platforms, or "Not applicable:".

## Open items
| Item | Owner | Due |
|---|---|---|

## Hand-off
| To | What they do next | By |
|---|---|---|
| `copywriter` | | |
| `graphic-designer` | | |
| `marketing-analyst` | | |
```

Checks attached to the sign-off request: the
[flow go-live](../checklists/flow-go-live.md) result.
