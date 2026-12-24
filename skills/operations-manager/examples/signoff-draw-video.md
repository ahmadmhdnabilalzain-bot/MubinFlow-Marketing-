# Worked example: the sign-off draw (a video line in Dubai)

> Study only: the agency has no staff (4qp). Read the people and hours below
> as a human team's example, never as ours: our capacity is agent runs, model
> limits and spend.

Invented agency, invented figures. Use it with step 4a of the
[bottleneck playbook](../playbooks/bottleneck.md).

**Case.** A video line has three stages: edit, mix, grade. The log
puts the constraint at the edit stage: one part-time editor with 18
available hours a week, 13 hours of editing planned: 72 per cent. The
queue still grows. The editor also gives a short sign-off on every
sound mix, every grade and every cut the agent drafts.

## Step 1. Count each approval step a week

| Approver | Items | Minutes each | Hours |
|---|---|---|---|
| Sound mixes | 8 | 15 | 2 |
| Agent-drafted cuts awaiting a human | 12 | 10 | 2 |
| Colourist | 5 | 12 | 1 |

```
scripts/signoff-draw.mjs --stage-hours 13 --available 18 \
  --signoff "sound mixes:8:15" \
  --signoff "agent-drafted cuts:12:10" --signoff "colourist:5:12"
sign-off draw per week:
  sound mixes: 2 h
  agent-drafted cuts: 2 h
  colourist: 1 h
draw 5 h; stage hours now 18
load 72.2% -> 100.0%
(at or over 100%: the queue grows)
```

## Step 2. State the real load

The editor's real load is 18 hours of 18, 100 per cent, not 72 per
cent. That explains the queue. The fix is to take the sign-offs off
the constraint (a second approver for mixes, one batched sign-off
slot a day), not to ask the editor to work faster.

## Dashboard hand-in for this line

Flow efficiency (touch over lead time) with lead time as its guard;
each row has n, owner and direction; the sign-off draw sits beside
the editor's utilisation row.
