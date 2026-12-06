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
- Release: person and date, level <n>

## Request
What the client asked, quoted, with date and channel, and the scope line it
falls outside.

## Change
What is added, removed or moved: deliverables, hours, price (AED), dates
(YYYY-MM-DD). Hours at the rate card, with the arithmetic.

## Effect
On the schedule (the Project Manager), on resources (the Operations Manager),
on results or budget (the Performance Lead), on account margin (percentage
points).

## Options
Two or three for the client, each worded "we can do X if you do Y", with price
and date.

## Recommendation
The option recommended and why, in the client's terms.

## Open items
| Item | Owner | Due |
|---|---|---|
One row for the client's decision, per dependency (assets, reviews) and for
the invoice line to add.

## Hand-off
| To | What they do next | By |
|---|---|---|
| `project-manager` | Re-plan after client approval | date |
| `operations-manager` | Confirm resources and capacity | date |
| `managing-director` | Sign off the change order | date |
```
