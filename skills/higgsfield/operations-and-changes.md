# Operations, support and recent changes

Verified: 2026-12-14

Read this to monitor usage, escalate a fault, set up an organisation,
size capacity, or see what changed lately.

## Usage reporting [S58]

- `GET /models/usage` returns completed generations and their
  estimated USD cost per time bucket and model, for the account the
  key belongs to. It is not a billing record: data can lag and omit
  requests, so reconcile with invoices.
- Parameters: `start`, `end` (default last 24 hours, at most 31 days),
  `timeframe` hour (default), day, week (from Monday) or month,
  `bound_to_timeframe` (default true), `model` (repeatable), `expand`
  (`time_series`, add `auth_method` for a per-key split), `page`,
  `limit` (default 50, at most 100).
- Only completed generations count; failed, moderated and cancelled
  ones are not charged [S58].
- Billing is pay-as-you-go by default: top up a balance. Invoice
  billing needs a committed-use or enterprise contract [S56][S58].

## Capacity [S57]

- Account concurrency spans all models; some models have their own
  separate limit. Above it, requests queue; a full queue gives 429
  `account_queue_full`. Higher and dedicated capacity exist for
  enterprise: email support with the models and the expected peak of
  concurrent requests before a planned rise [S57].
- Model timeouts: a request over its model's limit is marked failed
  and not charged; resubmit; if it recurs, send the `request_id` in
  support [S56]. The limits themselves are not published.

## Status and support [S59]

- Status page `status.higgsfield.ai` shows the Console, the Models
  API and webhook delivery with 90-day uptime; subscribe for
  incident notices [S59].
- Channels: support email for account, billing, invoices, enterprise;
  Discord for technical questions; the account manager for capacity,
  contracts, escalations [S59].
- Give: `request_id`, the `X-Correlation-ID` header, endpoint or
  model, the time in UTC [S59]. SLAs only under an enterprise
  agreement [S59].
- Retention wording differs slightly: the FAQ says outputs are kept "a
  minimum of 7 days" and may be removed at any time after; other
  pages say deleted after seven days [S56][S5]. Plan for exactly
  seven days at most.

## Organisations and keys [S60]

- An organisation shares API keys (and all their requests, billed to
  it), usage and history, billing, the webhook signing secret, the
  training opt-out, the retention period and SSO. A personal account
  has the same things for one person [S60].
- Two roles. Admin: create, edit, disable and delete keys; reveal or
  rotate the webhook secret; change billing; manage members and SSO.
  Member: use the workspace, view usage, keys and billing. A member
  calling an admin operation gets 403 [S60].
- Keys created by someone who leaves keep working: rotate on
  role changes. Keep two admins; one key per service and environment
  [S60].

## Keys and webhook endpoints [S110][S111]

- Keys: name them by service and environment; set an expiry for
  temporary or contractor use; read the last-used time to find unused
  ones; disable or delete to revoke. An expired key answers 403 with
  `code` `api_key_expired`, a disabled one 403 with `api_key_disabled`
  [S110]. Rotate by creating the new key, deploying it, then deleting
  the old one [S110].
- SSO is SAML (Okta, Microsoft or custom), set per organisation by
  members with the Manage SSO permission [S110].
- A webhook URL must be HTTPS, resolve only to public IP addresses and
  carry no credentials; other URLs are rejected at submit. Deliveries
  are signed from the moment the secret is first revealed [S111].
- Settings Higgsfield configures on request: account-wide retention,
  invoice billing, dedicated capacity [S112].

## Official clients [S61]

Python `pip install higgsfield-client` (3.8 or newer; env `HF_KEY` as
`id:secret`; `subscribe`, `subscribe_async`, `submit`, `status`,
`result`, `cancel`, `upload`, `upload_file`, `upload_image`).
TypeScript `npm install @higgsfield/client` (v2, env `HF_CREDENTIALS`;
server side only, blocks browser use; automatic polling and retries)
[S61]. Use `subscribe` for scripts; `submit` for workers with
lifecycle control; webhooks plus polling for production [S61].

## What changed lately (changelog, read 2026-12-10) [S62]

- 2026-12-10 Musical Cards (web and MCP).
- 2026-12-09 FLUX 3.1 Video (5 to 20 s, to 4K, references mentioned
  with @, edit mode); picture models also shipped on web and MCP
  (2026-12-03, 2026-12-08), not routes here (4pc). These ship there; the
  developer index does not list them, so the API route cannot be
  assumed.
- 2026-12-07 "Happy Wan" and "Happy Wan Prime" (Alibaba): up to 45 s
  at 1080p, up to 50 images, 10 videos, 10 audio clips, modes for
  references, frames, edit and extend. The API's Wan 3.0 pages read
  today allow 30 s and fewer references [S40][S62]. Happy Wan is a
  separate model from Wan 3.0 (connector ids `happy_wan`, 2 to 45 s;
  wan-and-happy-horse.md), not the API's Wan 3.0.
- 2026-12-05 Higgsfield Arena: a public blind-comparison ranking of
  video models with per-criterion win rates [S62]; treat it as one
  prior, not our own test.
- Contests and programmes (Prompt Battle, Runtime Contest, Talent) are
  platform promotions; they are not a basis for client work.
- Changelog counts: 73 releases, 87 features, 19 announcements, 14
  improvements, 12 fixes in the archive [S62].

## Habit

Re-read the model page before every new client project: pages change
weekly and carry their own usage notes.

## Choosing

- Monitor spend: the usage endpoint daily for the agency's own
  dashboard; it is an estimate and can lag, so month-end spend is
  reconciled with the invoice, not with this call.
- A stuck or slow job: the status page first, then the request id and
  correlation id to support; do not resubmit a job still running.
- A timeout failure: resubmit once (not charged); on a repeat, send
  the request id to support and move to a lighter route.
- More capacity: ask only when the queue stays above half its limit in
  the agency's steady month; the cost question goes to the owner.
- Organisation or personal account for a client: an organisation
  where more than one person holds keys, so the admin controls the
  webhook secret and key rotation.
- Not suited: using usage figures as a client invoice line; the price
  to the client is the owner's fixed price on the agreed route, never a raw
  figure.


## Traps

- A webhook endpoint must be public HTTPS and answer within ten
  seconds; a slow endpoint risks lost deliveries [S17434][judgment].
- Webhooks cover `completed`, `failed` and `nsfw`; build a poll as
  well for `canceled` [S17432][S17434].
- Rotating an API key does not change idempotency identity
  [S17433].
- A changelog entry dated before today may already be out of date;
  re-read before relying on it.
