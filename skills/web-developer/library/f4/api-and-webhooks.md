# APIs and webhooks that survive real traffic

Verified: 2026-12-13 (Stripe, GitHub, IETF and RFC pages read; HMAC
checked here).

Use when: a site calls a payment, CRM, WhatsApp or shipping API; a provider
calls the site (a webhook); or an integration "sometimes loses" an order or
lead. Not for: which integrations to choose (see
[integrations](../../playbooks/integrations.md)), form spam (see
[form spam controls](../../frameworks/form-spam-controls.md)).

Map: outbound calls from "Calling an API"; the request path from
"Request lifecycle"; REST, GraphQL and paging from "REST, GraphQL
and paging"; inbound hooks from
"Receiving a webhook"; signatures from "Signatures"; duplicates from
"Idempotency"; the choice from "Choosing". The checker script is
`scripts/webhook-check.mjs`: read it, then check a delivery by hand.

## Calling an API

- Rule: every outbound call has a timeout, a retry rule and a
  failure path the visitor can survive. [judgment]
- Starting point: timeout 5 to 10 seconds for a form hand-off, 20 to
  30 for a payment create; retry only idempotent calls (GET, PUT,
  DELETE are idempotent by definition; POST is not unless you add a
  key). [S5443][judgment]
- Backoff: wait 1 s, 2 s, 4 s with jitter, at most 3 tries, then
  queue the work and show the visitor success only if the data is
  safely stored.
- Secrets: keys live on the server; the browser never calls a
  provider with a secret key. Use a function or form proxy (see
  [serverless and databases](serverless-and-databases.md)).
- Trap: a form that waits for the CRM before replying. When the CRM is
  slow, the visitor submits twice. Store first, reply, then push to the
  CRM from a queue.
- Trap: ignoring the status class. 4xx means your request is wrong
  (do not retry); 429 and 5xx may be retried; read `Retry-After`.
- Log: request id, status, latency and a masked payload; never log a
  card number, password or full ID number.

## Request lifecycle

- Order of a call, so you know where it failed: DNS lookup, TLS
  handshake, request with auth header, status class, body parse,
  validate against a schema, cache or store. A timeout before the
  status means network or server; a status with a bad body means
  your parse or validate step. [judgment]
- Read the status class first: 2xx success, 3xx redirect, 4xx the
  request is wrong, 5xx the server failed; 429 carries `Retry-After`.
  [S46101]
- Safe and idempotent are different: GET is both and may be cached;
  PUT and DELETE are idempotent but change data; POST is neither.
  [S46100]
- Trap: reading the body before checking the status. An error page
  parsed as JSON throws a second, misleading error.
- Browser calls to another origin need the server to opt in with
  `Access-Control-Allow-Origin`; a method other than GET or a
  form-type POST triggers a preflight `OPTIONS`. Fix it on the
  server, never by proxying around it in the page. [S46102]

## REST, GraphQL and paging

- REST: one resource per URL, the method says the action. Fits a
  simple CMS or payment object. Cost: several calls to build one
  screen.
- GraphQL: one endpoint, the query names the fields. Fits a screen
  that joins many objects (Shopify Storefront). Cost: query cost
  limits; see [platform limits](../../frameworks/platform-limits.md).
- Paging: use the cursor the API returns, not a page number you
  count; cursors are opaque, so never build or edit one. [S46105]
- Stop on an empty page or a missing next cursor, and cap the pages
  per run (starting point: 20) so a loop cannot run for ever.
  [judgment]
- Trap: offset paging over data that changes; rows repeat or are
  missed. Keyset paging is in
  [serverless and databases](serverless-and-databases.md).

## Receiving a webhook

- Rule: verify, store, answer fast, process later. Return a 2xx before
  any slow work; providers treat a slow or failing response as a
  failed delivery. GitHub allows 10 seconds; Stripe asks for a quick
  2xx before complex logic. [S5441][S5440]
- Starting point: the handler (1) reads the raw body, (2) verifies the
  signature, (3) writes the event id and payload to a table, (4)
  returns 200, (5) a worker processes the stored event.
- Order: events can arrive late, twice or out of order. Do not assume
  "paid" arrives after "created". Use the event's own timestamp or
  re-fetch the object from the provider by id before acting.
- Trap: the handler does the work, takes 15 seconds, the provider
  retries, and the work runs twice. See "Idempotency".
- Trap: one endpoint that the whole internet can POST to. Verify the
  signature before touching the body; reject others with 400 and no
  detail.
- Trap: a framework that parses JSON before your code sees it.
  Stripe says it needs the raw request body for verification, and a
  parser that changes it breaks the check. [S5440]
- Monitor: alert when no event has arrived for the expected interval and when
  the dead-letter table has rows; on a client's site that alert goes to
  their own people (we keep no watch after delivery).

## Signatures

- Rule: the provider signs the body with a shared secret (HMAC-SHA256
  is the usual scheme); you recompute and compare in constant time.
  [S5440]
- Replay: a valid signed message can be re-sent by an attacker. Include
  a timestamp in the signed text and reject messages older than a
  window (five minutes is a common choice; read the provider's page).
  [judgment]
- Ran here: signing `timestamp.body` with HMAC-SHA256 and comparing
  with `crypto.timingSafeEqual` worked; re-serialising the parsed JSON
  with different spacing changed the bytes and the signature failed.
  Verify the raw bytes, not a re-built string.
- Rotation: accept two secrets during a rotation, then remove the old
  one.
- Trap: comparing with `===` (timing leak) or comparing the parsed
  object instead of the bytes.
- Test a captured delivery by hand: read `scripts/webhook-check.mjs`,
  write its check into the workspace as a test file, and have the
  client's pipeline run it. The agent does not run it.

## Idempotency

- Rule: a method is idempotent if repeating it has the same effect as
  doing it once; GET, PUT and DELETE are, POST is not. [S5443]
- For POST, the IETF draft defines an `Idempotency-Key` request header
  so a client can retry safely; a resource that sees the same key with
  a different payload replies 422. It is a draft, so treat the exact
  wording as moving. [S5442]
- Starting point for receiving: a table with a unique index on the
  provider's event id. Insert first; if the insert hits the unique
  index, the event was seen, return 200 and do nothing.
- Starting point for sending: generate a key per user action (a UUID
  made when the form renders), send it with the create-order call,
  store it with the order.
- Trap: the key made per attempt instead of per action. Each retry then
  looks new and creates a second order.
- Trap: marking the event "processed" before the work finishes. A crash
  loses it. Mark after, and make the work itself safe to repeat.

## Choosing

- Direct call from the server on form submit: fits a lead form with a
  forgiving CRM. Misfit: an order that must not be lost.
- Store then queue then push: fits payments, orders, bookings and any
  data with money or legal weight. Costs a table and a worker.
- No-code connector (Zapier, Make, n8n): fits low volume, a client
  who maintains it; has per-task prices and no strong delivery
  guarantee (owner approval for spend). Misfit: high volume or
  anything needing exact once-only handling.
- Polling instead of webhooks: fits a provider without hooks or a
  low-frequency report. Misfit: anything the visitor waits for.

## Quality gate

Done when every outbound call has a timeout, a retry rule and a
failure path; each webhook verifies a signature against the raw body,
rejects stale timestamps, stores the event, answers in under 3
seconds and ignores duplicates by event id; and an alert exists for
silence and dead letters.
