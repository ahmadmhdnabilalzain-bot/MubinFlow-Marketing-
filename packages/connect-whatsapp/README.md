# @payroll/marketing-connect-whatsapp

WhatsApp Business through Meta's Cloud API: approved templates, template
sends to people whose consent is on record, free-form replies inside
the customer-service window, and what happened read back.
`createWhatsAppConnector(options)` returns `send`, `reply`,
`createTemplate`, `templates`, `health`, `callback`, `verifyChallenge`.
Pages read 2026-12-07 on developers.facebook.com/documentation/
business-messaging/whatsapp/ (none shows a date): `getting-opt-in`,
`messages/send-messages`, `templates/overview`, `template-management`,
`template-quality`, `templates/marketing-templates`, `messaging-limits`,
`throughput`, `pricing`, `support/error-codes`, `webhooks/overview`,
`webhooks/create-webhook-endpoint`, `webhooks/reference/` (`messages/
status`, `messages/text`, `user_preferences`, `message_template_status_
update`, `phone_number_quality_update`), `reference/whatsapp-business-
account/phone-number-management-api`.

## The rules, every send

1. **Writing takes the worker capability**, and a key (1 to 128
   printable characters). No capability: `not-permitted`.
2. **The list**: `listSource.kind` must be `own-collected` with a
   description; a bought list, or none, is `list-refused`, whole.
3. **Consent, each person**: a record of `what`, `purpose`, `givenAt`,
   `how`, `source`, channel `whatsapp`. None, or withdrawn, or a
   marketing template with only utility consent, leaves the person out;
   the answer names each in `leftOut` with a reason. A stop read back
   since the consent was given also leaves them out (`stopped-since`)
   until the caller stores a newer consent.
4. **The template**: read from Meta; only `APPROVED`, in that language,
   is sent. Anything else is `template-not-approved` before a send.
   Body values only (a media header or a button with values is refused);
   the count of values must match.
5. **Hours and frequency (marketing only)**: `rules.hours` and
   `rules.weeklyCap` from the caller. Defaults: 09:00 to 18:00 Gulf time
   and 2 a week, from the CRM specialist pack's working rule
   ("promotional SMS and WhatsApp between 09:00 and 18:00 Gulf time";
   "no more than one or two a week per contact", both marked judgment).
   The UAE pack itself is silent on hours and frequency. Outside the
   hours: `outside-hours`. Utility templates have neither check.
6. **Acts once**: each person is claimed in the ledger (`claimItem`, an
   atomic first-wins) before the request. A repeat of the key returns
   the first answer (`replayed`) and sends nothing; the key for another
   call is `idempotency-conflict`. No answer from Meta leaves the
   person `unknown` and is never sent again by this package. A limit or
   a lapsed token stops the batch (`notAttempted`); the same key may
   then be run again for the rest. The default ledger is memory: a
   host must give a durable one with the same atomic claim.

## The token and the app secret

The token is opened from Secrets (purpose `platform-token`) and goes in
`Authorization: Bearer <token>`, the form every curl example on the
pages shows. It is never in an address; every message is scrubbed of
it. No sealed token: `not-connected`, naming the secret reference. The
app secret that signs call-backs is sealed under `platform-app`.

## Events and withdrawals

Meta has no call that reads the past ("no APIs for fetching historical
webhook data"), so events come by call-back. `callback(client, body,
signature)` checks `X-Hub-Signature-256` (HMAC-SHA256 of the raw body
with the app secret), keeps each call-back once (Meta retries for 7
days), and returns `events` (status: sent, delivered, read, failed,
played; template state; limit changes; inbound) and `withdrawals`, each
a record the caller stores:
`{ channel, purpose, phone, at, how }` with `how` one of `user-setting`
(the `user_preferences` stop), `delivery-refusal` (error 131050) or
`stop-word`. The connector also remembers each stop, so the next send
honours it before the caller has stored anything.
**Stop words: not found.** The pages name none; the provider's own stop
is the "Offers and announcements" setting. The caller passes
`stopWords` (an exact message, trimmed, case-insensitive); with none,
no word stops anything.

## Window, limits, health

`reply` sends free text only while the person's last message is under 24
hours old and they have not stopped since; else `window-closed`, no
request. `health` reads `quality_rating`, status and
`whatsapp_business_manager_messaging_limit` (250, 1K, 10K, 100K tiers;
`TIER_UNLIMITED` and a name this package does not know are given as
Meta says, with no number) and a later send to more people than the
limit read is refused. Throttling (codes 4, 80007, 130429, 131056, or
HTTP 429) is `rate-limited` and holds calls for 60 seconds: no page
gives a wait, so that is this package's own choice.

## For the owner's steps

- A Meta business portfolio, a WhatsApp Business Account and a
  registered business phone number for the client; a token for it.
- New portfolios start at 250 people in a rolling 24 hours outside
  service windows; 2,000 by business verification or 2,000 delivered
  messages in 30 days at high quality; then 10,000, 100,000, unlimited
  by quality and use (`messaging-limits`).
- Templates are reviewed on creation; "review can take up to 24 hours";
  100 creations an hour; a deleted approved template's name is held 30
  days. Throughput: 80 messages a second by default, up to 1,000.
- A per-person marketing cap exists and is not published; error 131049.
- Cost: per delivered message by category and the recipient's country
  code, since 2025-07-01; messages from people to the business are not
  charged. The UAE marketing rate rose on 2026-10-01 and new cards take
  effect 2027-01-01. **Figures: not found** in the page text (the AED
  rate card is a CSV or PDF download); `estimate` takes a table with its
  address and the day read and refuses one older than `maxAgeDays`.
  Volume tiers apply to utility and authentication.

## For the contract

Missing records: a contact (phone, language, channels); a consent
record with `what`, `how`, `source` and a withdrawal; a consent per
purpose; a withdrawal record to store; a WhatsApp platform id in
`MarketingPlatformId`; a send record (key, template, recipients, result
per person); a webhook-endpoint and app-secret purpose; Do Not Call
register screening (the playbooks name it; this package cannot check it
and asks the caller for consent proof only).

## Live proof

`MARKETING_WHATSAPP_LIVE=1` with `MARKETING_WHATSAPP_TOKEN`,
`MARKETING_WHATSAPP_WABA`, `MARKETING_WHATSAPP_PHONE` runs `health` and
reads the templates, and sends nothing. It is skipped unless switched
on; the lead runs it.
