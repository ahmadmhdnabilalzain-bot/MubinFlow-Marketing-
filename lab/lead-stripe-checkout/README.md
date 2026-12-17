# Lead's sandbox proof of w-stripe-checkout (2026-12-17)

Sandbox account only (livemode false); test card 4242; no real money.

1. The form in lab/w-stripe-checkout/form.txt was sent as is to
   POST /v1/checkout/sessions on the sandbox. Stripe accepted every
   field: invoice_creation custom fields (Seller, Licence), footer,
   invoice metadata order, adaptive_pricing off, statement suffix
   MUBINFLOW, metadata order and period, line "MubinFlow - Website",
   AED 1,500.00.
2. The hosted page showed AED 1,500.00 only (no currency switch),
   line "MubinFlow - Website". Paid in a headless browser with the
   test card; Stripe sent the browser to the success address.
3. Session status complete, payment_status paid.
4. Invoice (sandbox) status paid, finalised at payment, amount AED
   1,500.00, no tax line, custom fields Seller "quotesdone
   technologies" and Licence "Dubai DET licence 1633275", footer as
   sent, metadata order set, hosted_invoice_url and invoice_pdf set.
   The sandbox account's own name still shows as the account name;
   the live account's legal name is the trade name.
5. The real checkout.session.completed event (trimmed copy here) fed
   to the merged eventOf gave:
   {"ok":true,"event":{"kind":"paid","client":"C-TEST",
   "period":"C-TEST-2026-12-website","amount":150000,
   "currency":"AED","invoice":{"id":"in_..."}}}
