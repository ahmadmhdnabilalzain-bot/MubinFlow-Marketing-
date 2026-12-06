# Email or WhatsApp campaign build sheet (`email-campaign`)

- Client: <client>
- Version: v<n>, <YYYY-MM-DD>
- Author: `crm-email-specialist`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Built from: `marketing-strategy` v<n>, `copy-deliverable` v<n>,
  `design-deliverable` v<n>, `measurement-plan` v<n>
- Sign-off: `performance-lead`, <date>
- Client approval: <name and role>, <date>, <where the proof is>
- Release: <who>, <date>, level <n> | standing release <name>

A build sheet for one email, WhatsApp, SMS or mixed campaign. For
automated flows use the flow block in the lifecycle map and attach this
sheet for each message in the flow. Client approval applies where the
client owns a claim or an offer (for example a clinic's medical copy).

## 1. Campaign

- Campaign id, channel(s), owner, planned send date and time in Gulf
  Standard Time.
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
  the named releaser (or the standing release that covers it).
  Holdout size if used.
- Stop rules: complaint, bounce or error thresholds that stop the send.
  Safe stop: log it and tell the performance lead; restarting is a
  release.

## 7. Measurement

- Primary metric, guardrail metrics, attribution window, read date.
- Report destination and the person who receives it.

## Open items
| Item | Owner | Due |
|---|---|---|
| Any input missing, with the request sent and to whom | <name> | <date> |
| Pre-send checklist items still failing | <name> | <date> |

Checks attached: [pre-send](../checklists/pre-send.md) result with
evidence links.

## Hand-off
| To | What they do next | By |
|---|---|---|
| `marketing-analyst` | Read results on the read date | <date> |
| <releaser> | Release the send under the gate | <date> |
