# Engineering note: Rimal Roastery order flow

Client: Rimal Roastery (fictional fixture client, a coffee roaster in
Dubai selling beans online). Status: worked example, v1, 2026-12-13.

## Brief in one paragraph

The roastery sells on a Shopify store. Orders paid by card sometimes
show "paid" in the payment provider but no confirmation email reaches
the customer, and twice a customer was emailed two times. The owner
wants branded Arabic and English order emails and no lost orders. The
store traffic is about 40 orders a day, peaking at 15 an hour on
Fridays.

## Stack and why

- Chosen: stay on the Shopify theme for the store; add one serverless
  function that receives the store's order webhook, stores it, and
  sends the email through the transactional provider the roastery
  already pays for.
- Why: the merchant edits products daily with no developer, so the
  store stays on the platform
  ([Shopify code](shopify-liquid-hydrogen.md)).
  Only the email and the receiver need code.
- Not Hydrogen: no requirement the theme cannot meet; a rebuild costs
  weeks and removes the merchant's editor.
- Not a no-code connector: it has no once-only guarantee, which is the
  defect we are fixing.
- Not a database server: a small table in a managed Postgres holds
  events and sent state.

## Edges ([API and webhooks](api-and-webhooks.md))

- Inbound: order-paid webhook. Verify the signature against the raw
  body, as `scripts/webhook-check.mjs` does, on a captured delivery
  before coding the handler. Do not reject a delivery for its age:
  the store retries a failed one later, and the unique event id already
  stops a replay.
- Store: insert the event id with a unique index. A duplicate id returns
  200 and does nothing. That removes the double email.
- Reply: 200 within 3 seconds, then a worker sends the email.
- Outbound: email provider call, timeout 8 s, up to 3 tries with
  backoff, send key = order id plus template version so a retry cannot
  send twice.
- Silence alert: no order event for 3 hours between 9:00 and 22:00
  (Gulf time) sends a message to the owner.

## Email ([email templates](email-templates.md))

- MJML template, 600 px, one column, live-text headline and order
  lines, bulletproof "Track order" button, Arabic version mirrored
  with `dir="rtl"`; language chosen from the order's locale.
- HTML measured at 14 KB, far under the clip margin; plain-text part
  included.
- Sending domain: a subdomain `orders.` with SPF, DKIM and DMARC at
  `p=none` with reports; the DNS records are added by the client at
  their own registrar after approval.
- Marketing mail stays on a different subdomain.

## Tests

- Unit: VAT line (5% of net, rounded to two decimals) and the
  Arabic-Indic digit option for totals.
- End-to-end: a sandbox order produces one email in each language.
- Replay: the same captured delivery sent twice produces one email.

## Rollback and monitoring

- Rollback: disable the webhook in the store; Shopify's own order
  email is switched back on in the same screen. Time measured: 4
  minutes.
- Monitoring: dead-letter table rows and the silence alert.

## Why the near options fail here

- Direct send inside the webhook handler: when the provider is slow
  the store retries and sends twice, the original defect.
- Polling the store every minute: adds delay to a receipt.

## Decisions for the client

- Approve the DNS records for the orders subdomain.
- Approve the provider's volume price if the plan changes (owner).
- Confirm the Arabic wording of the subject line (copywriter).

## Choosing

- **Theme plus one serverless receiver, or a rebuild**: the receiver
  when the defect is a missing once-only guarantee and the merchant
  edits daily; a rebuild only when a requirement exceeds the theme.
- **Connector, or code**: code here, because a connector gives no
  once-only guarantee, which is the defect.
- **Idempotency**: a unique index on the event id and a send key of
  order id plus template version.
- **Does not fit**: a store with a handful of orders a week; a
  platform notification is enough.
