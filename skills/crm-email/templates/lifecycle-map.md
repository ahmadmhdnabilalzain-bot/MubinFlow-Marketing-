# Template: lifecycle-map

**Advice only: not a service we sell.**

Artifact `lifecycle-map`, produced by this role and signed off by the
performance lead; the client approves it. One map per client,
versioned, reviewed every quarter or after any change of offer,
channel or CRM. The block below is the whole structure; an example
repeats its headings exactly. The copywriter reads triggers, segments
and timing, the graphic designer reads the flows and channels, the
marketing analyst reads data and tracking.

```
# Lifecycle map (`lifecycle-map`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `crm-email-specialist`
- Status: draft | in review | changes requested | signed off | released
- Built from: `marketing-strategy` v<n>, `measurement-plan` v<n>,
  `access-checklist` v<n>
- Sign-off: `performance-lead`, <YYYY-MM-DD>
- Client approval: <name>, <role>, <YYYY-MM-DD>, <where the proof is>
  (the written approval of the map; dated after the version)
- Release: <who>, <YYYY-MM-DD>, level <n>[, standing release <name>]

## Scope
- Business model: one word from e-commerce, lead generation, B2B, blend.
- Goal: the one number this map serves, copied from `marketing-strategy`.
- Level and limit: today's level of that number, and the cost or
  efficiency limit the client set for it.
- Funnel: the conversion rates that size the goal (per cent), by stage.
- Sendable list: count, the definition (consent on record, not
  suppressed) and the date counted (YYYY-MM-DD).
- Today: what runs now and why this model fits, in a few lines.

## Stages
| Stage | Entry | Exit | Time-out | Owner | Size |
|---|---|---|---|---|---|
- One row per stage: the client's own word, the event or field that
  enters and exits it, the days before a contact leaves anyway (or
  "none"), an agent id or a named person with role, and a contact count.
- Counted: the date of the sizes (YYYY-MM-DD).

## Flows
| Flow | Trigger | Steps | Goal | Language |
|---|---|---|---|---|
- One row per flow: id and name; the exact event and source system;
  number and channel of steps; the goal event; the language rule
  (stored choice, or the rule for contacts with none stored).
- Suppression and priority: who never receives it and which flow wins.
- Release gate: threshold (contact count above which the client releases
  the send); releaser (the client's named user, with role); checked by
  automated readers before release.
- Standing release: name; audience; trigger; hours; frequency cap; stop
  rules; owner (named person with role); end date (YYYY-MM-DD). Write
  "Not applicable:" and why when no flow runs under one.
- Back-fill: whether existing contacts enter at launch, and the batch size.

## Timing and frequency
- Delays: one line for every flow, in hours or days from the trigger.
- Send hours: a table of channel by day of the week in UAE time
  (rows Monday to Sunday, columns email, WhatsApp, SMS), with the
  hours when nothing promotional goes (prayer time, iftar approach).
  In Ramadan, email moves to 20:30 to 22:30 (after iftar).
- Language rule: how a contact with no stored language is handled (the
  language of the sign-up, then the last reply, then one tap stored
  with its date), and who writes each language; Arabic text drafted by
  the agent is held, never scheduled, until the automated Arabic checks,
  which run on your text (`skills/arabic-editor/scripts/`
  `text-hygiene.mjs` and `dialect-markers.mjs`; steps in
  `skills/arabic-editor/playbooks/run-the-arabic-gate.md`),
  pass and
  are logged.
- Frequency cap: messages a week per contact, flows included; any
  different cap for a stated group on its own line.
- Calendar: Ramadan, Eid, month end and peaks that move the timing.

## Segments
- One line per segment: name, rule in field operators, the decision it
  changes, refresh cadence and minimum contact count for a test.
- Sensitive data: what the map never infers or segments on.

## Lead scoring
- Fit: criteria with points, total 20.
- Fit grades: the point range of each grade.
- Engagement: criteria with points and the decay rule.
- Engagement bands: the point range of each band.
- Qualified lead: the definition of a marketing-qualified lead (fit
  grade and engagement band), or "Not applicable:" and why.
- Thresholds and routing: bands, the action for each, and the owner.
- First-touch rule: minutes to first human contact for high intent and
  for others, in working hours.
- Review: date (YYYY-MM-DD) and the won and lost data used.
- Write "Not applicable:" and why when the model has no lead stage.

## Channels and consent
- One line per channel (email, WhatsApp, SMS), each with: opt-in source
  and wording version, record location, sender identity, hours, cap and
  the hand-over rule; "Not applicable:" and why for a channel not used.

## Data and tracking
- Fields: created or used, with the consent fields per channel.
- Lead source and UTM: values per the measurement pack.
- Events: each event needed, paired with the system that sends it.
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
