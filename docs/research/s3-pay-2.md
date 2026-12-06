# Stage 3 scout, payment (part 2): Tap, Telr, PayTabs

Scout report, no recommendation. Part 1 is `s3-pay-1.md` (contents,
tag meanings and Stripe, Checkout.com, N-Genius). Date of every
read: 2026-12-06. Answer order as in part 1.

Prefixes: TP = https://developers.tap.company/
TL = https://telr-api.readme.io/reference/  (pages read as `.md`)
PT = https://support.paytabs.com/en/support/solutions/articles/

## 4. Tap Payments

1. UAE: not found as a statement (the site has a UAE English
   section, https://www.tap.company/ae/en; its pricing page returned
   404). Payout currencies: payout API exists (TP reference/payout)
   but currencies not read: not found.
2. Hosted form: partly. "Saving cards does not require PCI
   compliance on your end ... Tap provides card SDKs for both web
   and mobile" (TP docs/recurring-payments.md). A Checkout SDK
   (Android, iOS, Flutter) is documented (TP docs/checkout.md).
   Whether a redirect page hosted by Tap exists: not found.
3. Saved card: verified. Enable "Save Card" via the account
   manager; `save_card=true` on a charge or authorise; Tap returns
   customer, card and payment agreement IDs. The first use is
   3DS; each renewal creates a fresh token from the saved card and
   a merchant-initiated charge with the agreement. "Recurring on Tap
   is not an automated process on Tap side": the merchant's system
   schedules it. TP docs/recurring-payments.md
4. Refunds: verified. Create-a-refund endpoint; refunds are covered
   by the idempotent field. TP reference/refunds, TP docs/idempotency
5. Invoices: partly. Create, update and list invoice endpoints exist
   (TP llms.txt). Automatic receipts after a charge: not found.
6. Idempotency: verified. Field `reference.idempotent` on charge,
   authorise and refund; same value within 24 hours returns the
   original response. TP docs/idempotency.md
7. Webhooks: verified. Header `hashstring`; the documented check
   is HMAC SHA-256 of listed fields with the secret API key.
   Retry rules: not found. TP docs/webhook.md
8. Test mode: verified. Test cards page and test keys (`sk_test_`).
   TP reference/testing-cards
9. Fees: not found.
10. Onboarding: partly. Leads and a Connect URL for merchant
    onboarding exist for platforms (TP llms.txt). Documents and time
    for a direct merchant: not found.

## 5. Telr

1. UAE: partly. A UAE VAT invoice layout exists (TL
   generating-an-invoice); the site has a /ae section (home page
   read, no text extracted; pricing page 404). Acceptance rules and
   payout currencies: not found.
2. Hosted form: verified. Hosted Payment Page: server creates an
   order, shopper is sent to Telr's page; "Your website does not
   gather card details". TL how-the-hosted-payment-page-works
3. Saved card: partly. "Continuous Authority" repeat sales: first
   transaction must be an authorised e-commerce or MoTo sale; later
   ones use class `cont` with no card details (TL
   recurring-transactions-1). Subscriptions via invoices let the
   customer use a different card each time (TL
   subscriptions-recurring-payments). Whether the first transaction
   can come through the hosted page: not found. SCA: EMV 3DS via
   Telr's own MPI on the Remote API (TL 3-d-secure); rules for
   later `cont` charges: not found.
4. Refunds: not found on pages read (the word does not appear in
   the pages fetched; a Remote API section exists in TL llms.txt).
5. Invoices: verified. Invoice creation with six layouts, including
   "UAE VAT invoice" and "Simplified Tax Invoice"; remote creation;
   Quicklink and e-invoice. TL generating-an-invoice
6. Idempotency: partly. No key; `cartid` "must be unique for each
   request" and a duplicate returns error E56 (TL payment-page).
7. Webhooks: verified. SHA1 hash over listed fields joined by
   colons with a secret key; fields are the signature checks.
   Retry rules: not found. TL webhook
8. Test mode: verified. Test cards page (CVV 123; some simulate
   3DS), `tran_test` field. TL test-cards
9. Fees: not found.
10. Onboarding: not found.

## 6. PayTabs

1. UAE: not found. A /en/uae page on paytabs.com loads but no
   text could be extracted from it. Payout currencies: not found.
   The English pricing page read showed Saudi riyal prices only
   (credit cards 2.25% + SAR 1, "testing phase", subject to
   change): not UAE data.
   https://paytabs.com/en/pricing/
2-8. Not found. Docs pages listed on https://docs.paytabs.com (hosted
   payment page, direct, managed form, own form, invoices, paylinks)
   returned 404 at the paths linked on the home page (relative
   links resolved by me; the true paths may differ).
10. Onboarding: verified in outline. Free account gives a "Test
    profile"; after onboarding with KYC a "live profile" is
    created; ask the account manager to go live. Documents depend on
    region (separate article, not read); time: not found.
    PT 60000712804-going-live-from-scratch-guideline (modified
    2025-10-21 per page)

## 7. Not found

- Stripe: default settlement currency and payout timing for a UAE
  account (a payouts table lists AE rows, column headings not read);
  UAE rules on SCA; documents and time to approval.
- Checkout.com: UAE acceptance; payout currencies; merchant-
  initiated charge flag; customer receipts; onboarding; fees.
- N-Genius: who may open an account; payout currencies; idempotency;
  3DS rules for recurring; customer receipts; fees; documents, time
  (network.ae pages refused with HTTP 403).
- Tap: UAE acceptance statement; payout currencies; hosted redirect
  page; receipts; webhook retries; fees; onboarding (pricing page 404).
- Telr: refunds; UAE acceptance; payout currencies; hosted-page card
  saving; webhook retries; fees; onboarding (pricing paths 404).
- PayTabs: all integration facts and UAE fees (docs paths 404).
- Amazon Payment Services: its documentation page is a script-
  driven page that returned no text, so it was left out.
- The search-and-scrape service had no credits; not used.

## 8. Contradictions between sources

- N-Genius: the card-on-file page says tokenisation supports only
  customer-driven payments from the payment page, while the
  Recurring Payments API page offers merchant-run fixed charges
  (needing PCI DSS on your server). Both are current; they describe
  different integrations, not a conflict in fact.
- Stripe: the save-and-reuse page points to an Off-Session Payments
  API in preview (v2), while the Setup Intents flow is the
  established one; the page does not say which a UAE account may use.
- Tap and Telr: both call repeat charges "recurring" but neither
  schedules them for you (Tap says so; Telr's subscriptions are
  invoice-based). No source contradicts another.
