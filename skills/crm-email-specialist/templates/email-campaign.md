# Template: email-campaign

**Advice only: not a service we sell.**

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
- Release: <who>, <YYYY-MM-DD>, level <n>[, standing release <name>]
  (a standing release only for a message inside an approved flow)

## Campaign
- Campaign id and name.
- Channel: one word from email, WhatsApp, SMS, mixed.
- Send: date and time (YYYY-MM-DD HH:MM UAE time) and any batching.
- Objective: one measurable outcome.
- Decision: what the result feeds.
- Funnel: the conversion arithmetic behind the objective.

## Inputs
- Strategy, copy, design and measurement inputs by artifact id and
  version.
- Notes: approvals and limits the inputs carry (approval reference,
  cleared copy, image rules).
- Missing: each missing input with who it was requested from and the
  date, or "Not applicable:" none.

## Audience
- Segment: rule in field operators, source, count at build time.
- Exclusions: each with its count (suppressed, recent buyers, in a flow,
  open complaint); the final count.
- Consent basis: the basis per channel, with the wording version.
- Consent proof: where the proof sits and the sample checked.
- Seed list: each named recipient paired with a device.

## Message
- Sender: name, address or number, and reply-to.
- Versions: one line per language with the subject and preview text, or
  the WhatsApp template name, category and variables, then the text.
- Body: one primary call to action and its URL.
- UTM: source, medium and campaign values per the measurement pack.
- Buttons: each button and what it does.
- Language and direction: English, Arabic right-to-left, or both; any
  variant template by audience group.

## Build checks
- One line per check: rendering (clients, light and dark), links, tokens
  and fallbacks, alt text, plain-text part, unsubscribe and preference
  link, template approval for WhatsApp.

## Send plan
- Schedule, throttling and time zone (Asia/Dubai); frequency-cap check.
- Release gate: threshold (contact count above which the client releases
  the send); releaser (the client's named user, with role).
- Stop rules: complaint, bounce or error thresholds that stop the send;
  safe stop: log it and tell the performance lead; restart is a release.
- Holdout: size in per cent, or "Not applicable:" and why.
- Hand-over: where replies go, the response time and what is handed to
  the client's team.

## Measurement
- Primary metric, guardrails, attribution window and read date
  (YYYY-MM-DD); where the report goes.
- Source field: the CRM source and campaign values the results carry.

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
