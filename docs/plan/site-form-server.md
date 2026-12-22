# The site form's server (Cloudflare)

- Server part (Cloudflare): `packages/site-deploy/src/adapters/
  cloudflare-site.ts`, counts in D1, events from measurement-plan. The
  build writes its configuration to `<out>.server.json`.
- Form: a limit per connection (`LIMIT`); delivery by the `send_email`
  binding (`EMAIL`) to `SITE_FORM_INBOX`, from `MAIL_FROM`. Sending is
  off until `MAIL_SENDING=on`. A failed send is held and retried hourly;
  our team is told at day 5 and it is deleted within 7 days.
- Held requests are encrypted, one key each in KV (`HOLD_KEYS`), because
  D1 Time Travel can restore a deleted row for up to 30 days.
- Counted clicks: one cap for the whole site (`CLICKS`), no address.

### To set on the Cloudflare account (nothing is set up yet)
1. Verify our mailbox as a destination address (free on every plan).
2. Onboard a SUBDOMAIN for Email Sending, e.g. `send.<domain>`, and use
   it for `MAIL_FROM`. It adds records under that subdomain only.
3. Bind `EMAIL`, `LIMIT`, `CLICKS`, `COUNTS` (D1), `HOLD_KEYS` (KV); add
   an hourly cron trigger.

**Warning, mail the domain already receives:** do not turn on Email
Routing for it: that replaces its MX records. Do not onboard the main
domain itself for sending: if it has no DMARC record Cloudflare adds
`p=reject`, which can get mail from other senders of the domain refused.
The send binding was not tried against a real account; local proofs
stand in for it.

- Going live: the build lists what is missing (`SITE_APP_URL`,
  `SITE_FORM_INBOX`) in `golive-needs.json`; `golive.ts` refuses.

### Prove it
    node --import tsx lab/w-site-build/pages-shots.mjs <work> <shots> \
      insurance-brokers,marketing,about,contact,privacy,terms
    node lab/w-site-build/pages-form.mjs <work>/build
    node packages/site-deploy/proof/site-worker.mjs
    node packages/site-deploy/proof/site-inbox.mjs
    LIGHTHOUSE_DIR=<dir> node lab/w-site-build/pages-lighthouse.mjs \
      <work>/build

### Still open
- No deploy step yet reads `<out>.server.json`, creates the tables and
  bindings or sets the cron; nothing is created in any account.
- Arabic Brokers page: largest paint just over 2.5 s (Arabic fonts).
- The Start button on the home page is not counted.
