# Template: lifecycle-map

Artifact id `lifecycle-map`. Produced by this role, signed off by the
performance lead. One map per client, versioned, reviewed every quarter
or after any change of offer, channel or CRM.

## 1. Header

- Client, date, version, author, sign-off owner. Fill from the brief.
- Business model: e-commerce, lead generation, B2B, or mixed. Pick
  the model in [lifecycle models](../frameworks/lifecycle-models.md).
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

## 8. Risks and open decisions

- Each risk with its detection signal and fallback. List unknowns the
  client must answer, with the person and the date.

## 9. Sign-off block

- Checks attached: [flow go-live](../checklists/flow-go-live.md) result.
- Performance lead decision and date.
