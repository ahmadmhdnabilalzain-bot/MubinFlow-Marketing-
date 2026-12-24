# Playbook: reconcile the send log

**Advice only: not a service we sell.**

Verified: 2026-12-13

Trigger: a send log or platform export to audit, a log that "does not
add up", sent minus delivered not matching bounces, missing messages,
or any deliverability review that starts from a log.

Inputs: the send log for the window (per day: sent, delivered, hard
bounced, soft bounced, deferred or blocked, still queued), the
platform dashboard for the same window, and platform access to ask for
codes. A log that cannot be reconciled is a finding, not an input
error.

## Steps

1. Reconcile each day. Sent = delivered + hard bounced + soft bounced
   + deferred or blocked + still queued. Residual = sent minus that
   sum. Do this per day, then for the window [judgment].
2. Rate it. Residual as a share of sent, per day and in total. Name
   the day the share peaks. Anything above rounding (about 0.1 per
   cent of sent) is a finding in its own right [judgment].
3. Say why it matters. Mail in no column is mail the platform handed
   on and nobody can see land. Unaccounted share is often the early
   sign of throttling or blocking, before bounces show [judgment].
4. Ask the platform for the codes. Write it as a named request:
   what (deferral and block codes and message ids for the residual
   messages on the peak day), from whom (the platform support
   contact), owner (the specialist), date (within one working day).
5. Say what each code family would mean, and mark it a hypothesis
   until the codes arrive [judgment].
   - Reputation: a 4xx or 5xx text naming reputation, a blocklist or
     spam content. Action: the stop rules, then the cause.
   - Rate limit: a deferral naming too many messages or connections.
     Action: slow the send to the provider's pace, per the ramp.
   - Authentication: a refusal naming SPF, DKIM or DMARC. Action: read
     the records and the aggregate report.
6. Compare the platform dashboard with the log for the same window
   and time zone. Any gap between the two is a second finding: say
   which is higher, by how much, and ask which one the platform
   counts as delivered.
7. Judge the send on counts and the stop rules while the codes are
   pending. If the residual is high on one provider's mail, pause that
   provider's sends under the safe-stop rule.

## Worked case (illustrative figures)

A weekly newsletter log, seven days, about 40,000 sent a week. Six
days sum to within 0.1 per cent. On one day 9,000 are sent and 8,100
are delivered, bounced or queued across the columns: 900, or 10 per
cent of that day, is in no column. Over the week it is 900 of 40,000,
2.25 per cent. Finding one: a tenth of that day's mail is
unaccounted. Request: deferral and block codes for those 900 ids, from
the platform's support contact, by the specialist, by tomorrow noon.
Reading: a rate limit or a reputation block at one provider is likely
[judgment]. The dashboard shows 8,400 delivered against the log's
8,100 in all its columns: finding two, a 300 gap, asked of the platform.

## Output

A one-page reconciliation: the per-day table with the residual column,
the peak day, the request, the code reading and the dashboard gap.
Attach it to the deliverability note.

## Failure modes

- Summing only the columns that look wrong. Reconcile every day.
- Treating a residual as a rounding error without a rate.
- Waiting for the codes before applying the stop rules.

Guidance for marketers, not legal advice.

## Choosing

- Log adds up within rounding: record it and move on.
- Gap under 1 per cent: ask the platform for codes before alarm.
- Gap over 1 per cent or a missing day: a finding; stop growth until
  it is explained.
- Platform cannot give codes: the log is unreconciled; say so rather
  than estimate.
