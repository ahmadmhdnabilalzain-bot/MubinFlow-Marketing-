# Stripe sandbox run, 17 Dec (lead)

Account: the company's Stripe sandbox, through the Stripe connector.

1. A Checkout Session made with the fields `sessionForm` sends
   (AED 1,500, one line "MubinFlow - Website (sandbox test)", order id
   as `client_reference_id` and `metadata[period]`), plus
   `invoice_creation[enabled]` and a statement suffix MUBINFLOW.
   Stripe accepted it.
2. Paid on Stripe's hosted page in a headless browser with Stripe's
   test card 4242. The page redirected to the success address.
3. The real `checkout.session.completed` event, trimmed to the fields
   the adapter reads (`event-trimmed.json`), parsed by `eventOf`:
   `{"ok":true,"event":{"kind":"paid","client":"C-TEST",
   "period":"C-TEST-2026-12-website","amount":150000,
   "currency":"AED",...}}`.
4. The invoice Stripe made is paid, AED 1,500, no tax line.

Found, for the code (unit w-stripe-checkout):

- The seller name on the invoice is the account's display name, not
  the trade licence name; each invoice must carry it.
- Stripe's adaptive pricing offered a buyer outside the UAE their own
  currency by default; the order's margin is kept in AED, so it is
  turned off per session.
- The adapter does not yet ask Stripe for an invoice or set the
  statement suffix.
