# Template: change-order

A change to scope, price or dates, produced by the Account Manager and signed
off by the Managing Director agent before it is prepared for release to the
client. Work starts only after client approval is on record. Process:
[Scope and change control](../playbooks/scope-change.md).

```
# Change to scope, price or dates (`change-order`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `account-manager`
- Status: draft | in review | changes requested | signed off | released |
  superseded
- Built from: `proposal` v<n>, `roadmap-90d` v<n>, `work-request` v<n>
- Sign-off: `managing-director`, YYYY-MM-DD
- Client approval: name and role, YYYY-MM-DD, where the proof is
- Release: who, YYYY-MM-DD, level <n>

## Request
Sender (name and role); date (YYYY-MM-DD); channel; the client's words,
quoted. Scope line it falls outside, quoted; scope line source: document and
section.

## Change
What is added, removed or moved: deliverables; hours; price (AED); dates
(YYYY-MM-DD). Hours at the rate card, with the arithmetic.

## Effect
Four labelled lines: schedule (dates moved); resources (hours, people);
results or budget (AED); account margin (percentage points). Each only a
value, or "Not known:" and who will find out by when.

## Options
Two or three for the client. Each: offer worded "we can do X if you do Y";
price (AED); date (YYYY-MM-DD).

## Recommendation
The option recommended and why, in the client's terms.

## Open items
| Item | Owner | Due |
|---|---|---|
One row for the client's decision, per dependency (assets, reviews) and for
the invoice line to add. Owner is an agent id, `client` or a named person with
role. Due is a date (YYYY-MM-DD) or a dash.

## Hand-off
| To | What they do next | By |
|---|---|---|
| `project-manager` | Re-plan after client approval | date |
| `operations-manager` | Confirm resources and capacity | date |
| `managing-director` | Sign off the change order | date |
```
