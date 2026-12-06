# Template: email-campaign

Artifact id `email-campaign`. A build sheet for one email, WhatsApp or
mixed campaign. Signed off by the performance lead before anything is
scheduled. For automated flows use the flow block in the lifecycle map
and attach this sheet for each message in the flow.

## 1. Header

- Campaign id, client, channel(s), owner, planned send date and time in
  Gulf Standard Time, version.
- Objective: one measurable outcome, and the decision the result feeds.

## 2. Inputs received

- `marketing-strategy` reference; `copy-deliverable` version;
  `design-deliverable` version; `measurement-plan` events and UTM rules.
- Anything missing, with the request sent and to whom.

## 3. Audience

- Segment rule as field operators; source list; count at build time.
- Exclusions: unsubscribed, suppressed, bounced, recent buyers, open
  complaints, contacts already in a conflicting flow. Count of each.
- Consent basis per channel and where the proof sits.
- Seed list for the test send: named recipients and devices.

## 4. Message

- Sender name and address; reply-to; subject and preview text, both
  languages if bilingual; preheader checked against the first line.
- Body structure: one primary call to action, its destination URL
  with UTM values per the lead-source taxonomy.
- Language and direction: English, Arabic right-to-left, or paired.
- WhatsApp: template name, category, language code, variables, buttons.

## 5. Build checks

- Rendering tested in the clients the audience uses, light and dark.
- Links, tokens, fallbacks and image alt text checked; plain-text part.
- Unsubscribe link and, for bulk email, one-click header confirmed.
- Postal or business identity in the footer; preference-centre link.

## 6. Send plan

- Schedule, throttling, time-zone logic, frequency-cap check.
- Release gate: list size above which a person releases the send, and
  the named releaser. Holdout size if used.
- Stop rules: complaint, bounce or error thresholds that pause the send.

## 7. Measurement

- Primary metric, guardrail metrics, attribution window, read date.
- Report destination and the person who receives it.

## 8. Sign-off

- [Pre-send](../checklists/pre-send.md) result with evidence links.
- Performance lead decision, date, and conditions if any.
