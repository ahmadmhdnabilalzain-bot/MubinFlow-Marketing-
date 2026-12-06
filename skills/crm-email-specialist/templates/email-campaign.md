# Template: email-campaign

Artifact `email-campaign`: a build sheet for one email, WhatsApp, SMS or
mixed campaign, produced by this role and signed off by the performance
lead. For automated flows use the flow rows of the lifecycle map and
attach this sheet for each message in the flow. Client approval applies
where the client owns a claim or an offer (a clinic's medical copy).
The block below is the whole structure; an example repeats its headings.

```
# Email or WhatsApp campaign build sheet (`email-campaign`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `crm-email-specialist`
- Status: draft | in review | changes requested | signed off | released
- Built from: `marketing-strategy` v<n>, `copy-deliverable` v<n>,
  `design-deliverable` v<n>, `measurement-plan` v<n>
- Sign-off: `performance-lead`, <YYYY-MM-DD>
- Client approval: <name and role>, <YYYY-MM-DD>, <where the proof is>
- Release: <who>, <YYYY-MM-DD>, level <n> | standing release <name>
  (a standing release only for a message inside an approved flow)

## Campaign
- Campaign id and name; channel (email, WhatsApp, SMS or mixed).
- Send: date and time (YYYY-MM-DD HH:MM Gulf time).
- Objective: one measurable outcome and the decision it feeds.

## Inputs
- Strategy, copy, design and measurement inputs by artifact id and
  version; anything missing and the request sent, with its owner.

## Audience
- Segment: rule in field operators, source, count at build time.
- Exclusions: each with its count (suppressed, recent buyers, in a flow,
  open complaint); the final count.
- Consent: basis per channel and where the proof sits.
- Seed list: named recipients and devices for the test send.

## Message
- Sender name, address and reply-to; subject and preview text per
  language, or the WhatsApp template name, category, language and
  variables.
- Body: one primary call to action and its URL with UTM values per the
  measurement pack.
- Language and direction: English, Arabic right-to-left, or both.

## Build checks
- Rendering tested (clients, light and dark), links, tokens and
  fallbacks, alt text, plain-text part, unsubscribe and preference link.

## Send plan
- Schedule, throttling and time zone (Asia/Dubai); frequency-cap check.
- Release gate: audience size above which a person releases the send,
  the named releaser, or the approved flow's standing release.
- Stop rules: complaint, bounce or error thresholds that stop the send;
  safe stop: log it and tell the performance lead; restart is a release.
- Holdout: size in per cent, or "Not applicable:" and why.

## Measurement
- Primary metric, guardrails, attribution window and read date
  (YYYY-MM-DD); where the report goes.

## Open items
| Item | Owner | Due |
|---|---|---|

## Hand-off
| To | What they do next | By |
|---|---|---|
| `marketing-analyst` | | |
```

Checks attached to the sign-off request: the
[pre-send checklist](../checklists/pre-send.md) result with evidence.
