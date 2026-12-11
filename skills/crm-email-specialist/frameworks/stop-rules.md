# Framework: stop rules for complaints and bounces

Use before any send to a list and on every live flow. These are our
rules, set to sit inside what mailbox providers publish, not their
rules. Mark them "our rule" when you quote them to a client.

## The numbers

- Complaints: aim under 0.1 per cent of delivered mail. Gmail names
  0.10 as the line to stay under and 0.30 as the line never to reach
  [S1][S2]. Our rule: at 0.1 or more, hold growth and look; at 0.3 or
  more, stop.
- Hard bounces: our rule is stop at 2 per cent of sent on any send
  or any rolling day. A clean, consented list sits well under 0.5.
- Unsubscribes: above 0.5 per cent a send is a fatigue signal, not a
  stop. Cut frequency for that segment first.
- Complaint rate is complaints over delivered mail, not over sent.
  Say which one a number is. Postmaster Tools shows Gmail traffic only
  and lags up to 24 hours [S9], so a platform report is your same-day
  signal and Postmaster is the check a day later.

## Why these are ours

Mailbox providers publish ceilings, not behaviour. Reputation moves
before the ceiling: a domain at 0.25 is already in trouble with
providers that do not publish at all. Stopping at 0.3 and 2 leaves
room to act. A rule that trips only at the provider's line trips after
the damage.

## What a stop does

1. Pause the live sends the domain owns, on every channel, at once.
   This is a protective action: no release is needed to stop.
2. Save the evidence: the counts, the send, the segment, the source.
3. Tell the performance lead and account manager the same hour.
4. Find the cause before any restart: source of the list, a segment
   that was not meant to be in it, frequency, a subject that misled.
5. Restart only through the ramp in [volume ramp](volume-ramp.md),
   one step back from where it tripped, released by the client (LEDGER 4a).

## When the standard move is wrong

- A bounce spike from one source (an import, one company's server
  down) is a list problem, not a domain problem: suppress that source,
  keep the rest paused until the next send reads clean.
- A complaint rate computed on a few hundred delivered is noise. Under
  1,000 delivered, read each complaint rather than the rate, and stop
  on three complaints in one send whatever the rate says [judgment].
- Do not "fix" a stop by dropping the least engaged and resending the
  same day. That hides the source and spends the reputation left.

## Where the checks live

The connect-email package's `judgeRates({ delivered, bounced,
complaints })` applies these rules and returns a call (`go`, `watch`,
`stop` or `too-few`), both rates and the reasons. It works over
messages sent (delivered plus bounced) and counts every bounce, so say
so when you quote it beside a platform report. Fewer than 200 sent is
`too-few` unless a stop line is already crossed. It watches at 0.1 per
cent complaints or 1 per cent bounces. Read the answer as a verdict
with its counts:
"stopped: complaints 0.34 per cent of 2,900 delivered". Quote the
counts. A verdict with no counts is not yet evidence.
