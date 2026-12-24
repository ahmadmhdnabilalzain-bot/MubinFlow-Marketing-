# AI provider limits and errors (spend, ramp, size)

Verified: 2026-12-14 (re-read against the Claude docs that day).
Read when a run, a caption job or a speech job
fails with 400, 413 or 429, or before a burst of bulk work. Figures are
for the Claude API [S33800][S33801]; speech vendor codes are in the
[ElevenLabs errors](../../elevenlabs/errors-and-recovery.md) file.

## Spend-limit error: exact values [S38600][S38601]

| Item | Value |
|---|---|
| Tier cap reached | HTTP 429, `error.type` `rate_limit_error` |
| JSON path of the code | `error.details.error_code` |
| Code value | `enforced_spend_limit_reached` |
| `retry-after` header | absent: never on this 429 |
| Own limit reached | HTTP 400, `invalid_request_error` |
| Own limit message | "You have reached your specified API usage limits..." |
| Workspace limit message | "...specified workspace API usage limits" |
| Message states | the date access resumes (tier cap: 00:00 UTC, the 1st) |
| Claude Code workspace limit | may give 429, with `retry-after` |
| Managed Agents spend 429 | no code: the message alone tells |

Body: `{"type":"error","error":{"type":"rate_limit_error","message":
"...","details":{"error_code":"enforced_spend_limit_reached"}},
"request_id":"req_..."}`. Match on the code, never on the message. On
Managed Agents the code is absent and the message must not be matched
in code: stop on any 429 without `retry-after` [S38601][judgment].

SDK class per SDK (the narrow class is caught before the broad one;
RateLimitError also catches the code class) [S38601][S38602]:

- Python: code `anthropic.EnforcedSpendLimitReachedError`; 429
  `RateLimitError`; 400 `BadRequestError`; all `APIStatusError`.
- TypeScript: code `Anthropic.EnforcedSpendLimitReachedError`; 429
  `RateLimitError`; 400 `BadRequestError`; all `APIError`.
- Java: code `com.anthropic.models.
  EnforcedSpendLimitReachedException`; 429 `RateLimitException`; 400
  `BadRequestException`; all `AnthropicServiceException`.
- C#: code `Anthropic.Models.
  AnthropicEnforcedSpendLimitReachedException`; 429
  `AnthropicRateLimitException`; 400 `AnthropicBadRequestException`;
  all `AnthropicApiException`.
- PHP: code `Anthropic\EnforcedSpendLimitReachedException`; 400
  `BadRequestException`; 429 and the base class not read.
- Go: no class. Test `apierr.ErrorCode() ==
  anthropic.ErrorCodeEnforcedSpendLimitReached`, or
  `apierr.StatusCode` 429 or 400, after `errors.As(err, &apierr)`.

Python reads `e.error_code`, `e.type`, `e.api_message`, `e.status_code`,
`e.request_id`. Java `errorCode()` and `type()` return an Optional. A
stream error event arrives as `APIStatusError` (Python) or `APIError`
(TypeScript) with HTTP 200: read `error_code`, not the status [S38602].
Ruby and the PHP parts marked "not read" were not opened.

Recovery path (the tier cap and our own limit differ):
1. Tier cap, 429 code `enforced_spend_limit_reached`: all requests of the
   organisation stop until 00:00 UTC on the 1st, or at once on a higher tier.
   Stop the loop (the SDK retries 429 twice, and a cap never clears), pause
   every queue, tell the Managing Director. A tier rise is requested on the
   Console Rate limits page, "Request tier increase" [S38600]. Any extra spend
   needs the owner's yes.
2. Our own limit, 400: no retry. With the owner's yes, raise or remove the
   limit under Spend limits in the Console (never above the tier cap) [S38600].
3. After access returns, replay the queue as in the
   [replay check](../playbooks/incident-response.md).

## Which error is it (read the code, not the status)

- 429 `rate_limit_error`, code `enforced_spend_limit_reached`, no
  retry-after: tier monthly spend cap crossed. No retry.
- 429 `rate_limit_error`, code `ramp_limit_exceeded`, retry-after:
  usage grew too fast. Retry after the wait.
- 429 `rate_limit_error`, retry-after, no code: RPM, ITPM or OTPM
  limit. Retry after the wait.
- 400 `invalid_request_error`, "reached your specified API usage limits": the
  limit we set ourselves. No retry: raised only with the owner's yes.
- 413 `request_too_large`: body over the size cap. No retry: split
  (SDK class `ContentTooLargeError` in Python and TypeScript).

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
