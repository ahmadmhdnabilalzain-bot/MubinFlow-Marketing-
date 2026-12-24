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
3. Two urgent `stop-rule` escalations at once: the performance lead and
   the account manager.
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

The connect-email package's `judgeRates({ delivered, bounced, complaints })`
applies these rules and returns a call (`go`, `watch`, `stop` or `too-few`),
both rates and the reasons. It works over messages sent (delivered plus
bounced) and counts every bounce, so say so when you quote it beside a
platform report. Fewer than 200 sent is `too-few` unless a stop line is
already crossed. It watches at 0.1 per cent complaints or 1 per cent bounces.
Read the answer as a verdict with its counts: "stopped: complaints 0.34 per
cent of 2,900 sent, the base the package counts". Quote the counts. A verdict
with no counts is not yet evidence.

## Settings read today (2026-12-14)

- Google: keep the Postmaster spam rate under 0.10 per cent, never
  0.30 or more; the rate is calculated daily; above 0.3 a bulk sender
  gets no delivery mitigation until it has stayed below for 7 days
  [S16200][S16201]. Google names no bounce figure.
- Yahoo: spam rate below 0.3 per cent, counted on mail delivered to
  the inbox, so a platform that divides by sent reads lower than
  Yahoo does [S16202]. Complaints come through the Complaint Feedback
  Loop, needed for every DKIM domain.
- Microsoft: the page read gives no complaint line; its rule is
  authentication, with 550 5.7.515 on failure [S16203]. The Outlook
  complaint line stays our rule [judgment].
- The 2 per cent hard bounce stop is therefore our rule, set from
  practice, and is quoted as ours.

## Choosing

- Send to 40,000 with complaints at 0.12 per cent: hold growth, read
  the source, do not stop. Not a stop: stopping at the watch line
  teaches the team to ignore the stop line.
- 3 complaints in a 600-delivered send: stop on the count rule, not
  the rate.
- Bounces 2.4 per cent, all from one imported file: suppress that
  file, pause the send, resend only after a clean read. Not a domain
  change: the domain did nothing wrong.
- Flow, not a campaign, trips the line: pause the flow's entry, not
  the whole domain, unless the rate is domain-wide.
- Client wants to restart the same day: only through the ramp, one
  step back, and only the authorised user releases.

## Traps

- Quoting a rate on sent as the platform's rate on delivered.
- Reading Postmaster as same-day; it lags by up to a day.
- "Fixing" by deleting the complaints from the report.
- A stop with no evidence saved: nobody can find the cause later.
