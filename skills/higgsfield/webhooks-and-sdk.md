# Webhooks and SDKs

Verified: 2026-12-10

Read this to be told when a request ends without polling, or to use
the official clients.

## Webhooks

- Add the query parameter `hf_webhook=<URL-encoded HTTPS endpoint>` to
  the submit URL. Deliveries are HTTP POSTs after the request reaches
  `completed`, `failed` or `nsfw` [S19][S22]. (A cancel is not listed
  as a trigger: confirm by polling.)
- The endpoint must be public HTTPS, accept a JSON body, and answer
  within ten seconds [S19].
- Envelope: `request_id`, `status`, `error`, `expires_at`, and
  `payload` (images, video or audio; `payload` is null on `failed`
  and `nsfw`) [S19].
- Signed with the Standard Webhooks scheme: headers `webhook-id`,
  `webhook-timestamp`, `webhook-signature` (`v1,<signature>`, one or
  more, space separated) [S19].
- The signing secret starts `whsec_`; it is created the first time it
  is revealed in console Settings, and until then deliveries are not
  signed. One secret covers the whole account; in an organisation only
  admins can reveal or rotate it [S19].
- Verify with a Standard Webhooks library on the raw body, before
  parsing; five-minute timestamp tolerance [S19]. Manual check: strip
  `whsec_`, base64-decode to the key, HMAC-SHA256 over
  `id.timestamp.rawbody`, base64, constant-time compare to each
  signature [S19].
- Rotation: the new secret works at once, the old one for 24 hours;
  at most two are valid together [S19].
- Retries: 5xx and network failures for up to two hours; a 4xx is
  permanent. Duplicates occur: deduplicate on `webhook-id` [S19].
- The legacy `X-Webhook-Secret-Key` header is to be retired [S19][S22].

### Steps to wire one

1. Store the secret in the secrets manager, never in the repository.
2. Answer 2xx only after durably recording the event.
3. Reject malformed bodies; acknowledge valid duplicates with 2xx.
4. Keep a poller as recovery: a missed delivery after retries, or
   data deleted early, is only visible by status [S19][S20].

## Official clients

The index lists client libraries for Python and TypeScript [S2]. The
model pages show them: `higgsfield_client.subscribe(<id>,
arguments=...)` in Python, `higgsfield.subscribe(<id>, {input,
withPolling: true})` from `@higgsfield/client/v2` in TypeScript with
credentials from `HF_CREDENTIALS` [S14]. `subscribe` submits and
waits; it hides the idempotency key and the request id, so for
production use the REST calls (api-lifecycle.md) where each is a
stored fact [judgment].

## Failure modes

- Unsigned deliveries trusted: anyone who knows the URL can post.
- Parsing JSON before verifying: re-serialised bodies fail the check.
- Slow handler: over ten seconds counts as a failed delivery; queue
  the work and answer at once.
