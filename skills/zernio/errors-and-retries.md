# Errors, retries and idempotency

Verified: 2026-12-13

## When to read

When a call fails, a post shows `failed` or `partial`, or a retry
might double-post. Retry rules decide whether a client sees one post
or two.

## Map

For the envelope, read "Read the error". For safe retries, read
"Idempotency". For a failed post, read "Retry a failed post". For
codes, read "Codes worth knowing".

## Read the error

v1: a flat JSON envelope with a stable `type` and `code`, plus
`param`, `details`, and on a platform refusal `platform` and
`platformError`. Branch on `type` and `code`, never on the `error`
text, which is reworded between releases [S11]. Some codes are upper
case; compare exactly [S11].

v2: one body under `error` with `code`, `type`, `message`, `param`,
`issues`, `requestId`, `retryable` and `docUrl`. Branch on `code`;
retry only when `retryable` is true; send `requestId` to support
[S11].

Types: `invalid_request_error` 400, 409 or 422;
`authentication_error` 401; `permission_error` 403 (or 402 on a
billing gate); `not_found` 404; `rate_limit_error` 429;
`platform_error` 502 or the platform's 4xx; `api_error` 500 or 503
[S11].

## Idempotency

Send an `Idempotency-Key` (a fresh UUID per logical post, up to 255
characters) on every `POST /v1/posts` and the same key on every retry
[S10].

- First call `201`; the retry creates nothing and returns `200` with
  the original post. Treat that `200` as success [S10].
- `POST /v1/posts` checks three layers over 24 hours, in order: same
  key (original post, or `409 idempotency_conflict` while it is still
  running), same `x-request-id` with the same content fingerprint
  (original), and the same fingerprint alone (`409` with
  `details.existingPostId`) [S10].
- The key matches alone: a changed body (a re-uploaded media address)
  still returns the original post [S10]. To change the post after a
  key was used, `PUT` it; do not re-create it.
- Keys last 24 hours and are scoped to the credential and the exact
  path; the same key on a different `postId` returns `422`
  `idempotency_key_reused` [S10][S11].
- Only a `2xx` is stored; a failure releases the key so the retry runs
  for real [S10]. After a `5xx` or timeout, list the posts for the
  profile first and check before retrying; an empty read is
  inconclusive [S10].
- In a workflow tool, generate a fresh UUID per HTTP node; one shared
  key across nodes returns the first node's post for the others [S10].
- Default: derive the key from the grid row (client code, platform,
  piece id, slot time) hashed to a UUID, so a rerun of the same month
  cannot double-post and a changed slot is a different key
  [judgment].

## Retry a failed post

A scheduled post that fails ends `failed` or `partial`; no envelope
comes back. `POST /v1/posts/{postId}/retry` re-runs only the failed
targets [S11][S9]. Read each target's `errorCategory` first [S9]:

| `errorCategory` | Meaning | Action |
|-|-|-|
| `auth_expired` | token expired or revoked | client reconnects |
| `user_content` | breaks a platform rule | fix the content, then retry |
| `user_abuse` | platform spam or rate limit | slow down, wait |
| `platform_rate_limit` | throttled | retried a few minutes; later retry |
| `quota_exhausted` | shared daily quota empty | wait for reset |
| `platform_error` | platform 5xx | retry later |
| `system_error` | Zernio side, rare | retry; support if it persists |

`errorSource` says who can fix it: `user` needs the agency or client;
`platform` and `system` are worth retrying [S9]. Facebook's anti-spam
block (368, 1390008) is not retried; wait hours [S9]. With zero
content retention on, a failed post's text is cleared and it cannot be
retried: create a new post [S9].

Decision rule:
- Retry once for `platform_error`, `system_error` and
  `platform_rate_limit` after the wait. If it fails again, send the
  client the files and the caption to post themselves, in the app and
  by e-mail, then log; nobody of ours posts by hand.
- Never retry `user_content` unchanged.

## Codes worth knowing

- `account_read_only` 403 with `requiredScope` [S2][S11].
- `account_parked` 409 [S2][S11].
- `ACCOUNT_DISCONNECTED` 403 on `POST /v1/posts` when a target's
  connection has expired [S11].
- `queue_slot_conflict` 409 on a move [S11].
- `account_restricted` 422: after three identical account-level
  failures the account is restricted; publish-now and past times are
  refused, scheduled posts still accepted, and one publish-now is let
  through 24 hours after the last failure [S18].
- `workspace_billing_required` 402 [S12].
- `insufficient_balance` 402 on X [S33].
- `invalid_redirect_url`, `PLATFORM_BETA_RESTRICTED`,
  `ACCOUNT_NOT_ENABLED_FOR_POSTING` in the shared registry [S11].
- `instagram_business_account_unresolved` [S11].

## Pre-flight

Before each month, call account health for every account: `canPost`
true and not restricted. A channel that is suspended fails every
upload with `403` [S28][S2].

## Failure modes

- Retrying a create without a key after a timeout: a double post, or
  a `409` with `existingPostId` [S10].
- Treating `207` as success [S9].
- Branching on the message text [S11].
- Retrying a restricted account in a loop [S18].
