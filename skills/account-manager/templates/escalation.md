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
Three sentences, facts only: what happened, when, who is affected; then
Severity: red | amber (rules below the block).

## Impact
Five labelled lines, each with its basis: money (AED); time (days); reach or
customers; health score change (from, to); renewal risk (low | medium | high).

## Known and unknown
Known: what is confirmed, with evidence. Unknown: each unknown with who will
find out (agent id or named person with role) and by when (YYYY-MM-DD).

## Told to the client
The exact words; who said them; when (YYYY-MM-DD HH:MM); channel; written
recap: when sent (YYYY-MM-DD HH:MM) and channel. If nothing yet, the planned
time.

## Options
Two to four, each naming: cost (AED); risk; effect on the client; effect on the
team. Include "do nothing" if it is a real option.

## Recommendation
The option you choose, in one sentence; what you would say to the client;
prevention started: what was started so it does not recur.
Ask: one sentence: the decision you need, from whom, by when.

## Timeline
| When | What happened | Evidence |
|---|---|---|
One row per event: YYYY-MM-DD HH:MM; what; link to the message, file or report.

## Open items
| Item | Owner | Due |
|---|---|---|
One row for the decision needed (the decision, who decides, what happens with
no decision), and one per unknown still to resolve and per prevention step.
Owner is an agent id, `client` or a named person with role. Due is a date
(YYYY-MM-DD) or a dash; put an hour in the item's text.

## Hand-off
| To | What they do next | By |
|---|---|---|
| `managing-director` | Decide; write to the client where needed | date |
```

Severity rules (outside the block):

- Red: a client threatens to leave or involves a lawyer, a public mistake, a
  legal or regulatory claim, impact above AED 5,000 or ten percent of a monthly
  fee, or an invoice 60 days overdue [judgment].
- Amber: a risk to a date or a result with a recovery plan, or a dispute between
  roles after one conversation.
- No blame in the note. Update it when facts change and raise the version.
- Short note variant: when a one-page note is too long, send five lines:
  Issue (one sentence, with the time it happened); Impact (AED, days,
  customers); Options (two, each with a cost in AED or hours); Ask (the
  Ask line above); Owner and date (who acts, by when). Never send facts
  without options and an ask.
- Cover: in Open items, the decision row names who decides, how they are
  reached and the hour the note must be read by; when that person cannot
  be reached, name the next person who may decide, or write "contain
  only", and the written message you will send.
- Cap and evidence: in Known and unknown, quote the liability wording and
  its figure, say "no lawyer has read it for this event" when true, and
  say where the evidence copies are kept.

Worked case, short note (invented): "Issue: the Qasr Bikes report sent at
09:10 on 2027-02-04 showed 412 leads; the true figure is 321 (a duplicate
form feed). Impact: the client planned stock on 412; no spend moved.
Options: (a) corrected report today plus a written message, cost 1
hour; (b) corrected report only, cost 15 minutes, high risk they hear it
elsewhere. Ask: decide (a) or (b), from the Managing Director, by 12:00
today. Owner: account-manager acts at once on (a); the automated duplicate
check is owned by marketing-analyst from 2027-02-05."
