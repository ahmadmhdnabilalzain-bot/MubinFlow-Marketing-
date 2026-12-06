# Template: escalation

Escalation note, produced by the Account Manager for the Managing Director. It
has no sign-off step and stays inside the agency; the Managing Director decides.
One page, sent the same working day the trigger fires. Process:
[Escalate and hold difficult conversations](../playbooks/escalation-talks.md).

```
# Escalation note (`escalation`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `account-manager`
- Status: draft | in review | superseded
- Built from: `account-plan` v<n>; also useful: `client-report` v<n>,
  `client-update` v<n>, `status-report` v<n>

## Issue
Three sentences, facts only: what happened, when, who is affected. Severity:
red | amber (rules below the block).

## Impact
Money (AED), time (days), reach or customers, health score change, renewal
risk. Each with its basis.

## Known and unknown
What is confirmed, with evidence; each unknown with who will find out and by
when (YYYY-MM-DD).

## Told to the client
The exact words, who said them, when, which channel. If nothing yet, the
planned time.

## Options
Two to four: cost (AED), risk, effect on the client, effect on the team.
Include "do nothing" if it is a real option.

## Recommendation
The option you choose, in one sentence, and what you would say to the client.

## Timeline
Dated events (YYYY-MM-DD hh:mm) with links to messages, files and reports.

## Open items
| Item | Owner | Due |
|---|---|---|
One row for the decision needed (the decision, who decides, deadline, what
happens with no decision), and one per unknown still to resolve and per
prevention step.

## Hand-off
| To | What they do next | By |
|---|---|---|
| `managing-director` | Decide; call the client where needed | date and time |
```

Severity rules (outside the block):

- Red: a client threatens to leave or involves a lawyer, a public mistake, a
  legal or regulatory claim, impact above AED 5,000 or ten percent of a monthly
  fee, or an invoice 60 days overdue [judgment].
- Amber: a risk to a date or a result with a recovery plan, or a dispute between
  roles after one conversation.
- No blame in the note. Update it when facts change and raise the version.
