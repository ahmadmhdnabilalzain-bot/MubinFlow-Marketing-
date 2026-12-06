# Lifecycle map (`lifecycle-map`)

- Client: <client>
- Version: v<n>, <YYYY-MM-DD>
- Author: `crm-email-specialist`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Built from: `marketing-strategy` v<n>, `measurement-plan` v<n>,
  `access-checklist` v<n>
- Sign-off: `performance-lead`, <date>
- Release: <who>, <date>, level <n> | standing release <name>

One map per client, versioned, reviewed every quarter or after any
change of offer, channel or CRM. Fields in angle brackets are filled
by the author; every other line says what a senior writes there.

## 1. Scope

- Business model: e-commerce, lead generation, B2B, or mixed. Pick the
  model in [lifecycle models](../frameworks/lifecycle-models.md).
- Goal and the one number it serves (revenue, booked jobs, qualified
  leads). Copy it from `marketing-strategy`; never invent a target.

## 2. Stages

One row per stage. Columns, each one line:

- Stage name and definition in the client's words.
- Entry rule: the event or field value that moves a contact in.
- Exit rule: what moves them out, including a time-out.
- Owner: marketing, sales or service.
- Size today: count of contacts, with the date counted.

A stage with no exit rule is a defect: contacts pile up and fatigue.

## 3. Flows

One block per flow. Fields:

- Flow id and name; stage served.
- Trigger: the exact event, its source system and its delay.
- Entry filter and suppression: who must never receive it (open
  support case, bought in the last N days, in another flow).
- Steps: channel, delay, message purpose, exit condition per step.
- Goal event and attribution window; the owner of the result.
- Release gate: list size above which a person approves the send.
- Status: planned, built, live, paused; link to the build sheet.

## 4. Segments

- Segment name, rule written as field operators, refresh cadence.
- Why it exists: the decision it changes. Cut segments that change none.
- Minimum size for a test; below it, no split testing.

## 5. Lead scoring (lead-gen and B2B only)

- Fit criteria and points; engagement criteria and points; decay.
- Threshold for marketing-qualified, routing rule, response-time rule.
- Review date for the weights, with the won/lost data used.

## 6. Channels and consent

- Per channel: opt-in source, wording, record location, sender
  identity, quiet hours, frequency cap.
- WhatsApp: template categories used; service-window handling;
  hand-over rule to a person.

## 7. Data and tracking

- Fields created or used; lead-source values; UTM carried into CRM.
- Events needed from the site, store or call tracking.
- Offline outcomes sent back to ad platforms and how.

## Open items
| Item | Owner | Due |
|---|---|---|
| Each risk with its detection signal and fallback | <name> | <date> |
| Each unknown the client must answer | <person> | <date> |
| Weights review date, with the won and lost data used | <name> | <date> |

Checks attached: [flow go-live](../checklists/flow-go-live.md) result.

## Hand-off
| To | What they do next | By |
|---|---|---|
| `copywriter` | Write each flow message by purpose | <date> |
| `graphic-designer` | Design the templates the flows need | <date> |
| `marketing-analyst` | Wire events and the KPI map | <date> |
