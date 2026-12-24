# Worked example: replay classification (a Dubai clinic's nudges)

Advice only: not a service we sell. The nudges are the client's own tool; we
send no bulk messages. Read it for the replay count.

Invented clinic, invented figures. Use it with "Replay after an
outage" in [incident response](../playbooks/incident-response.md).

**Case.** The reminder tool for a Dubai clinic's booking nudges was
down from 22:00 to 06:30 Gulf time. The vendor says it is fixed at
11:00. The tool holds 48 queued nudges and offers "replay all". A
nudge is valid only until its appointment time.

## Steps 1 and 2. Freeze, list, label

The replay is frozen. The 48 items are listed with their queued time
and appointment time (the expiry), and each gets one label:

- 14 are already done: the tool sent them in its last minutes before
  it failed and did not clear them. Replayed they are duplicates.
- 19 are expired: their appointment time is before 07:00 Gulf now.
- 15 are still valid: appointments from 08:00 onwards today.

```
node scripts/replay-count.mjs queue.csv --now 2026-12-14T03:00:00Z \
  --minutes-each 2
queue 48
already done (duplicates): 14
expired: 19
still valid: 15
wrong if replayed: 33 of 48 (68.8%)
by hand: 15 x 2 min = 30 min
```

## Step 3. The exact count

"Replay all" would be wrong for 33 of 48 items, 68.8 per cent: 14
patients nudged twice and 19 told about an appointment that has gone.
The 15 valid items are replayed once, each with an idempotency token,
so a repeat of the replay cannot send twice.

## Step 4. Manual route against the fix

By hand through the approved channel, the 15 valid items take about
30 minutes (2 minutes each). Waiting for the vendor's bulk-replay fix
is promised for tomorrow, 24 hours. By hand is faster; the first
appointment is at 08:00. The account manager, not operations, tells
the clinic what happened.
