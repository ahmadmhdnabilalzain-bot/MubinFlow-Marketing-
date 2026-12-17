# Errors and recovery

Verified: 2026-12-14. Pages: [S14][S10][S7][S1].

## Error body

`{"error":{"code":"snake_case","message":"..."}}` with the HTTP status
set; streaming sends an event with `event_type: "error"` [S14].

## Codes and the move

- `invalid_request` 400: fix the request. For Omni: duration over 15 s,
  two frames with a duration over 10 s, aspect ratio not 16:9 or 9:16,
  a start offset past the film's end [S14][S1][S4].
- `failed_precondition` 400: billing or a prerequisite is missing [S14].
- `parameter_unknown` 400: remove the field [S14].
- `authentication` 401: key missing or wrong. A 401 can also appear on a
  long synchronous call that outlived its token window: use streaming
  or background [S14][S4].
- `payment_required` 402: prepay balance empty. Do not retry; add credit
  [S14][S10].
- `permission_denied` 403: restricted project, verification, billing
  issue, or a key reported leaked. New key in the same project does not
  help; the project is judged [S14][S10].
- `model_not_found` 404: wrong or shut-down model string [S14].
- `rate_limit_exceeded`, `too_many_requests`, `quota_exceeded` 429:
  back off. Per-minute limits recover in a minute; daily quota resets at
  midnight Pacific; a spend limit counts a rolling 10 minutes [S14][S7].
- `api_error` 500, `service_unavailable` 503, `deadline_exceeded` 504:
  transient; retry with backoff [S14].
- `aborted` 409: retry at a higher level [S14].
- `unimplemented` 501: the feature is not supported for that model [S14].

## Blocked outputs

`safety`, `recitation`, `language`, `prohibited_content`, `spii`,
`blocklist`, `image_safety`, `image_prohibited_content`,
`image_recitation`, `image_other`, `content_blocked`: change the input
and try again; do not retry the same input [S14]. A `BlockedReason.OTHER`
may mean the terms are breached or the content is unsupported [S10].
`language` means an unsupported language blocked the request: which is
why no prompt holds Arabic (`arabic-and-gulf.md`) [S14][S1].
`recitation` is cured by a more unique prompt [S10]. `no_image`: the
model made no image [S14].

## Retry rules

- Retry only 408, 429 and 5xx; never 400, 402 or 403 [S10].
- Exponential backoff with jitter: 1 s, 2 s, 4 s, 8 s; set a maximum
  count [S10]. The official Python SDK retries up to four times,
  starting near 1 s and capping at 60 s [S10].
- Paid media calls are different: a lost connection after the call
  went out may still have been billed. Do not resend a paid generation
  blindly; read the stored interaction by id first if one exists,
  otherwise count it as one attempt and report an unknown charge
  [judgment]. The product's engine does the same (`adapters-today.md`).

## A call returned but is empty or wrong

1. No `model_output` step: read `status`; `incomplete` means cut by a
   token limit [S17].
2. A film but not the one asked for (cuts, wrong length): the prompt
   did not say "single continuous shot" or the duration was set
   (`omni-prompting.md`) [S1].
3. A large film absent: use `uri` delivery (`omni-generate.md`) [S1].

## Added from the troubleshooting page (read 2026-12-14) [S14621]

- `temperature`, `top_p` and `top_k` are ignored on Gemini 4 and 3.6
  and later; the page says they return deprecation-warning headers and
  will return 400 in a future release. Remove them from every request
  now; do not use them to cure a recitation block.
- 403 `PERMISSION_DENIED` "Your project has been denied access" with
  `FREE_TIER_VERIFICATION_REQUIRED` means verify the account on a
  device in AI Studio or set up billing. Free-tier eligibility is
  judged per Google Cloud project: a new key in the same project does
  not help, and upgrading to paid does not unlock free-tier quota.
- Thinking is on by default on Gemini 3.x; high latency or token use
  is cured by a lower thinking level, not by a retry.
- A `max_output_tokens` read from the models page is the ceiling, not
  a target; `incomplete` status is the sign of a cut.
- Repeated tokens in tables or structured output: tell the model not
  to align Markdown tables, replace `\u` escapes with UTF-8 in prompt
  examples, and make every structured field required without naming
  an order.
- Tool retrieval errors (400) arise only with deferred tools: not used
  by the agency's calls.

## Choosing

- Retry or change: retry only 408, 429 and 5xx with 1, 2, 4, 8
  seconds plus jitter; change the request on 400; stop and report on
  402 and 403.
- Same input again after a block: never; change the input, since a
  blocked reason repeats for the same input.
- A paid film call lost on the wire: read the stored interaction by id
  before anything else; a resend can be a second charge.
- A free-tier project refused: billing, not a new key.
- Not suited: retrying inside a loop without a maximum; two failed
  attempts on one step end the step.

## Escalate when

- Two attempts on one step fail: stop and report (attempt budget).
- 403 or 402: nothing to retry; tell your manager.
- A blocked output on a client's own footage: report it to the client; do not
  change the material.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Traps

Re-read 2026-12-14 [S17415][S17420]:

- 429 `rate_limit_exceeded` counts RPM, TPM or RPD; exceeding any one
  triggers it, and limits are per project, not per key [S17420].
- Daily limits reset at midnight Pacific time, not UAE midnight
  [S17420].
- Spend limits run on a rolling 10 minutes by tier, a separate stop
  from RPM [S17420].
- A `failed_precondition` 400 can mean billing is off [S17415].
- Live: 120 seconds idle closes with 1008 [S17415].
