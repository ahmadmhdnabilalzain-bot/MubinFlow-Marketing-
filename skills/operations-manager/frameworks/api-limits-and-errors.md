# AI provider limits and errors (spend, ramp, size)

Verified: 2026-12-14. Read when a run, a caption job or a speech job
fails with 400, 413 or 429, or before a burst of bulk work. Figures are
for the Claude API [S33800][S33801]; speech vendor codes are in the
[ElevenLabs errors](../../elevenlabs/errors-and-recovery.md) file.

## Which error is it (read the code, not the status)

- 429 `rate_limit_error`, code `enforced_spend_limit_reached`, no
  retry-after: tier monthly spend cap crossed. No retry.
- 429 `rate_limit_error`, code `ramp_limit_exceeded`, retry-after:
  usage grew too fast. Retry after the wait.
- 429 `rate_limit_error`, retry-after, no code: RPM, ITPM or OTPM
  limit. Retry after the wait.
- 400 `invalid_request_error`, "reached your specified API usage
  limits": the limit we set ourselves. No retry: raise it.
- 413 `request_too_large`: body over the size cap. No retry: split.

Codes can be added: an unknown code is handled by its status [S33801].

## Spend caps

Tier caps per calendar month: Start USD 500, Build USD 1,000, Scale
USD 200,000; Custom has none [S33800]. At the cap all requests of the
organisation pause until 00:00 UTC on the 1st, so every client's agents
stop together. The SDK retries 429 by default, so a cap makes a retry
storm: stop the loop at the first
`enforced_spend_limit_reached` [S33801]. Our own limit (set in the
Console under Spend limits, never above the tier cap) gives a 400 and
states when access resumes; the workspace variant names the workspace
[S33800]. A Claude Code workspace limit can give a 429 with retry-after
instead [S33800].

## Ramp limits

A ramp limit caps growth: highest per-minute use in the recent past
plus a step, rising each minute, never above the rate limit; input and
output counted apart; fast mode has its own; cache reads do not count;
Message Batches are exempt [S33800]. The error text usually states the
step. Fix: wait the retry-after, hold the rate that works, rise one step
a minute, start bulk jobs low and spread evenly [S33800]. Case: 400
captions queued at once after a quiet week fail with 429 though under
the limit: send 20 a minute, step up, or use a batch.

## Organisation limit status

Limits are per organisation; see tier and limits on the Console Rate
limits page and spend on the Spend limits page. Every response carries
`anthropic-ratelimit-requests-*`, `-input-tokens-*`, `-output-tokens-*`
(limit, remaining, reset in RFC 3339) [S33800]. Log them per run: remaining
under 20 per cent is the signal to slow down before a 429 [judgment].

## Request size

413 `request_too_large` is returned before the API sees the call.
Maximum bytes: Messages 128 MB, Token counting 128 MB, Batch 256 MB,
Files 500 MB [S33801]. Do not resend: split the job, upload through
Files and refer to the file id, or send a transcript rather than the
audio or video itself [judgment].

## Numbered check before a retry

1. Read status, type, code and `request_id`; keep them in the log.
2. Spend cap or own limit: stop, tell the Managing Director the date
   access returns (1st, 00:00 UTC for the cap).
3. Ramp: obey retry-after, then raise the rate by one step a minute.
4. 413: split. 5. Unknown code: treat by status, report the code.
