# @payroll/marketing-connect-email

Sends a client's marketing email through the client's own Mailgun
account, only to people whose consent is on record, and reads back what
happened. `createEmailConnector(options)` gives `send`, `checkDomain`,
`readSuppressions` and `readEvents`. Every answer is `ok` or a refusal
with a code (`src/mailgun.ts`); the provider's words are data.

## Why Mailgun, and what a second provider needs

Chosen because its pages (read 2026-12-07, documentation.mailgun.com)
show every interface the brief names: sending from the client's own
domain (`POST /v3/{domain}/messages`), domain verification with a
`valid` mark per DNS record (`GET /v4/domains/{name}`), suppression
lists (`/bounces`, `/complaints`, `/unsubscribes`), events
(delivered, failed, opened, clicked, complained, unsubscribed) and a
sandbox (a sandbox domain, and `o:testmode`). A second provider needs:
a sending call that takes custom headers, a read of each DNS record's
state, the three suppression lists, an event feed with a recipient and
a failure severity, and key-in-header auth. The seam is `src/mailgun.ts`
(requests) plus the field names in `domain.ts`, `suppress.ts`, `events.ts`.

## The key

Opened from Secrets for one call (`keyRef(client)`, purpose
`platform-token` unless set). It goes out as `Authorization: Basic
base64("api:" + key)`, never in an address; the key and that string are
scrubbed from every message. No key: `not-connected`, naming the
missing reference.

## What a send does, in order

1. Worker capability and idempotency key. A finished key replays its
   first outcome and touches nothing.
2. Shape: the from address is on the sending domain (or its parent);
   every body holds `{unsubscribe}` (the visible link); an HTTPS
   `unsubscribe.urlTemplate` with one `{id}`.
3. List source: only `own-signups`, `own-customers`,
   `event-registrations`; anything else, or none, refuses the list
   whole (`list-refused`).
4. Hours: the caller's, in Gulf time. Default 09:00 to 18:00, every
   day. The UAE pack is silent on email hours (its 09:00 to 18:00 rule
   is for SMS and WhatsApp), so that window is used until a person says
   otherwise. Outside them: `outside-hours`. Mailgun is told
   `o:deliver-within` the minutes left, so a retry cannot land late.
5. The domain is read (`GET`, no send) and judged: state `active`, not
   disabled, not a sandbox domain, SPF and DKIM `valid` in Mailgun's
   records, and DMARC found by the host's `dns` resolver (any `p=`;
   Gmail and Yahoo accept `none`). Otherwise `domain-unverified` and no
   message is posted. Without a resolver DMARC is `not-checked`, which
   counts as not verified.
6. The domain's three suppression lists are read in full; a partial
   read refuses the send.
7. Each recipient carries a consent record (`marketing-email`, when,
   how, withdrawn when). Left out and named: `no-consent-on-record`,
   `consent-withdrawn`, `consent-not-yet-given`, `suppressed-*`,
   `weekly-cap-reached` (the caller's cap, default 3 a week from the
   CRM pack; counted from this ledger).
8. One request per recipient, so each carries its own
   `List-Unsubscribe` (HTTPS, plus an optional mailto) and
   `List-Unsubscribe-Post: List-Unsubscribe=One-Click` (RFC 8058; Gmail
   and Yahoo pages). Each recipient is claimed in the ledger
   (`claimStep`, an atomic first-wins) before the request. An answer
   lost on the way, or a claim left by a run that died, is `unknown`
   and is never sent again; a 429 or a refused key sent nothing, and a
   repeat with the key resumes. The default ledger is memory: a host
   must give a durable one with the same atomic claims.

The unsubscribe address is the client's own, so it works without the
agency. A withdrawal read back (unsubscribe, complaint, hard bounce)
comes from `readEvents` and `readSuppressions` as `Withdrawal` records
for the caller to store; this package stores none. `testMode: true` sets
`o:testmode=yes` (Mailgun charges for test-mode messages).

## Reading back

`readEvents` calls the events API once per event name, follows `paging.
next` only on Mailgun's host under the same path, and reports
`partial` if the page limit ended it. Mailgun's page calls this API
deprecated for the Logs API, whose answer shape the page does not show,
so the Logs API is not used. Event time is read as seconds or
nanoseconds by size, because the reference and the manual disagree.
The recipient is `envelope.targets`. Mailgun keeps events 1 to 30 days
by plan.

## Not found in Mailgun's pages (so refused or guarded)

The words `valid` can take (only `valid` counts); the sending records'
field list (taken as the receiving records' list); a time to wait after
429 (ours: one minute, `waitMs`); whether Mailgun's DKIM signature covers
custom `List-Unsubscribe` headers (RFC 8058 requires it); whether
`%recipient.x%` variables work in custom headers (so one request per
recipient is used); Retry-After.

## For the owner

- An account at mailgun.com for the client (or the agency's, with the
  client's domain added), a sending domain, and the DNS records added
  by the client's domain holder: SPF, DKIM, the tracking CNAME, MX if
  bounces by mail are wanted, and a DMARC record (`p=none` suffices for
  Gmail and Yahoo). DNS can take 24 to 48 hours.
- A primary API key sealed in Secrets. Mailgun's Basic auth uses the
  user `api`. Domain sending keys only send; reads need the primary key.
- Prices read 2026-12-07 at mailgun.com/pricing (US dollars, monthly):
  Free 0 (100 a day, 1 custom domain, 1 day of logs); Basic 15 (10,000
  a month, then 1.80 per 1,000); Foundation 35 (50,000, then 1.30 to
  1.10 per 1,000, 5 days of logs); Scale 90 (100,000, then 1.10 down to
  0.40 per 1,000, 30 days of logs). Prices change; recheck before use.
- Limits: sandbox domains send only to authorised recipients (up to
  5); verified domains escape the 300 a day sandbox limit. Gmail asks
  one-click unsubscribe and DMARC of senders above 5,000 a day to Gmail,
  and spam rates below 0.30% (aim for 0.10%); Yahoo asks the same of
  bulk senders and honouring unsubscribes within 2 days.
- Microsoft's sender-requirements page could not be read, so nothing
  here rests on it.

## What the contract should gain

A channel on a consent (today a kind: `marketing-email`); an address
type apart from `addressData`; a withdrawal record with a cause
(complaint, bounce) and the evidence; a send record with per-recipient
outcome; a hours and cap policy record.

## Live proof

`MARKETING_EMAIL_LIVE=1 MARKETING_EMAIL_KEY=... MARKETING_EMAIL_DOMAIN=...
[MARKETING_EMAIL_REGION=eu] pnpm --filter
@payroll/marketing-connect-email test` reads the domain's judgement,
its lists and a day of events. It sends nothing.

## Deliverability (round 53)

Pure judgements, no network and no sending (sending stays off):
`checkSpf`, `checkDkim`, `checkDmarc` read TXT answers the host gives;
`parseReport` and `summarise` read a DMARC aggregate report (method
after parsedmarc, Apache-2.0; our own code); `judgeRates` applies our
own stop rules (complaints aim under 0.1 per cent, stop at 0.3;
bounces stop at 2 per cent); `rampPlan` gives a volume ramp for a new
domain. These are our rules, not a provider's or regulator's.
