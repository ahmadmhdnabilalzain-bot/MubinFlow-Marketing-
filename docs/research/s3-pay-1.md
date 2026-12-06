# Stage 3 scout, payment (part 1): Stripe, Checkout.com, N-Genius

Scout report, no recommendation. Part 2 is `s3-pay-2.md` (Tap, Telr,
PayTabs, Not found, Contradictions). Date of every read: 2026-12-06.
Tags: `verified` = read on the page named; `reported` = secondary
source; `not found: <where looked>`. Pages were read with curl (the
`.md` form of developer pages). Answers follow the brief's order:
(1) UAE businesses and payout currencies, (2) hosted card form,
(3) saved card, later charge, strong customer authentication (SCA),
(4) refunds, (5) invoices or receipts, (6) idempotency key,
(7) webhooks and signing, (8) test mode, (9) fees, (10) onboarding.

## Contents

1. Stripe
2. Checkout.com
3. N-Genius (Network International)
4. Tap Payments (part 2)
5. Telr (part 2)
6. PayTabs (part 2)
7. Not found (part 2)
8. Contradictions between sources (part 2)

Prefixes: ST = https://docs.stripe.com/  SW = https://stripe.com/
CK = https://www.checkout.com/docs/  NG = https://docs.ngenius-payments.com/

## 1. Stripe

1. UAE: verified. Stripe has a United Arab Emirates site with
   prices in AED, and lists AE in multi-currency settlement ("paid
   out in up to 18 supported currencies"; the page lists AE among
   locations). Which currency is the default for a UAE account:
   not found on the pages read. Stripe's terms carry UAE regional
   terms (governing law Ireland). Pages:
   SW en-ae/pricing, SW ae, ST payouts/multicurrency-settlement,
   SW en-ae/legal/ssa
2. Hosted form: verified. Checkout has a "Full hosted page" variant
   for saving a payment method (the page index lists hosted,
   embedded page, embedded form, Elements). ST payments/checkout/
   save-and-reuse. Payment Element is an iframe (card data goes to
   Stripe): ST payments/save-and-reuse.
3. Saved card: verified. Setup Intents save a payment method with
   no payment; "authenticates the payment method when required".
   Later: "A later payment might still require customer
   authentication." Off-Session Payments API charges later when
   the customer is not present; it needs API v2 with version
   header `2026-11-18.preview`, supports card, Apple Pay, Google
   Pay, SEPA and ACH debit, and reports outcomes by v2 webhook.
   ST payments/save-and-reuse, ST payments/off-session-payments/
   integrate-with-off-session-payments. 3D Secure: Stripe says SCA
   regulation applies in EEA, UK, India, Japan, Australia; "3DS is
   optional in other regions". ST payments/3d-secure. The page does
   not say what the UAE requires: not found.
4. Refunds: verified. Cancel before completion at no cost; full or
   partial refund after success; processing fees are not returned;
   refunds draw on available balance. ST refunds
5. Invoices and receipts: verified. Subscriptions "automatically
   generate invoices"; receipts are created for all successful
   payments and refunds, viewable online, optional PDF, emailed
   automatically or manually. ST billing/subscriptions/overview,
   ST receipts, ST invoicing
6. Idempotency: verified. Header `Idempotency-Key`, up to 255
   characters; v1 keeps results at least 24 hours; all POST
   requests accept it; mismatched parameters on reuse error.
   ST idempotency
7. Webhooks: verified. Signing secret begins `whsec_`; header
   `Stripe-Signature`; HMAC with SHA-256 over the payload.
   ST webhooks
8. Test mode: verified. Sandboxes with test cards; test IBAN and
   test debit tokens for AE payouts. ST testing, ST payouts
9. Fees: verified (AED price page, read 2026-12-06). 2.9% + AED 1.00
   per successful transaction, domestic cards; +1% for
   international cards. Dispute fee AED 60.00. Instant payouts 1.5%,
   minimum AED 2.00. Billing "pay as you go" 0.7% of Billing
   volume; Invoicing starter 0.4% per paid invoice (as listed on the
   pricing page; plan names not read in full). SW en-ae/pricing
10. Onboarding: verified in outline. Create account, complete the
    account checklist, verify the business in the Dashboard; "Know
    Your Customer" information is collected; sandbox usable first.
    Documents required for a UAE company and time to approval: not
    found. ST get-started/account/activate

## 2. Checkout.com

1. UAE: not found as a statement. The site offers an Arabic UAE
   language option only (CK pricing page footer list). Payout
   currencies: not found on pages read (the docs mention currency
   accounts and sub-accounts: CK funds-management pages listed
   in https://www.checkout.com/docs/llms.txt).
2. Hosted form: verified. "Hosted Payments Page ... You never
   handle the customer's sensitive payment details"; the provider
   handles authentication. CK payments/accept-payments/
   accept-a-payment-on-a-hosted-page.md. Flow and Payment Links
   also exist (CK payments-solution-comparison.md).
3. Saved card: partly. The Vault stores customers, payment
   instruments and network tokens (CK payments/
   store-and-manage-credentials/store-credentials.md). "Remember
   Me" lets customers save details at the hosted page, shared
   across merchants with it enabled. How a later charge without the
   customer is flagged (merchant-initiated): not found on pages read.
   SCA: supports 3DS up to 2.2.0; `3ds.enabled`, optional
   `attempt_n3d` downgrade (CK payments/authenticate-payments.md).
4. Refunds: verified. Refund by payment ID; "unreferenced refunds"
   only for US cards. CK payments/manage-payments/refund-a-payment.md
5. Invoices and receipts to the paying customer: not found on pages
   read. (Reconciliation invoices to the merchant exist, CK llms.txt.)
6. Idempotency: verified. Header `Cko-Idempotency-Key`; endpoints
   include /payments and /refunds; keys expire after 72 hours by
   default (changeable via account manager). CK developer-resources/
   api/idempotency.md
7. Webhooks: verified. HMAC; hex `Cko-Signature` header, key set in
   the workflow webhook action; up to eight automatic retries over
   increasing intervals. CK developer-resources/event-notifications/
   receive-webhooks.md
8. Test mode: verified. Test account, sandbox, test cards. CK
   developer-resources/testing.md and /testing/test-cards.md
9. Fees: verified that none are published as numbers: "Your
   business deserves tailored pricing" (flat-rate structures, no
   setup or account fees stated). https://www.checkout.com/pricing
10. Onboarding: not found (page links "Get test account").

## 3. N-Genius (Network International)

1. UAE: partly. Docs use AED examples and fils minor units (NG
   docs/card-on-file.md). Who may open an account, and payout
   currencies: not found (network.ae pages refused: HTTP 403).
   Multi-currency pricing and dynamic currency conversion exist
   (NG llms.txt entries).
2. Hosted form: verified. Hosted Payment Page; "Network
   International handles all payment card information". NG docs/
   hosted-payment-page-1.md. Hosted Session (web SDK) also listed.
3. Saved card: verified, with limits. "The current tokenisation
   flow supports customer-driven payments from the payment page":
   the customer re-enters the security code each time (NG docs/
   card-on-file.md). Charging without the customer: a separate
   Recurring Payments API, fixed amount, daily/weekly/monthly/
   annual, "disabled by default", and "requires PCI DSS compliance"
   on your server (NG reference/recurring-payments-via-api.md).
   Token reuse through the Direct API: NG docs/tokenization-guide.md.
   SCA: EMV 3DS; enablement via relationship manager (NG docs/
   reporting.md). How 3DS applies to the recurring API: not found.
4. Refunds: verified. POST to a capture's `/refund`; partial refund
   not possible for multi-currency-pricing payments. NG reference/
   refund-a-capture-1.md
5. Invoices and receipts: partly. "Pay by Link" sends invoices as
   payment links (NG docs/pay-by-link.md). Automatic receipts or
   tax invoices to cardholders: not found.
6. Idempotency: not found (no mention in llms.txt or pages read).
7. Webhooks: verified. Payloads "are not signed"; a secret header
   configured in the portal is the check; optional encryption key;
   "no retries" if the server is down. NG reference/
   consuming-web-hooks.md, NG docs/webhooks.md
8. Test mode: verified. Sandbox account, sandbox cards and tokens,
   Postman collection. NG reference/sandbox-test-environment.md
9. Fees: not found.
10. Onboarding: verified in outline. Sign up for a sandbox, test,
    complete the business profile with company and bank details,
    email ecom-integration@network.global, then live credentials.
    Documents and time: not found. NG docs/
    getting-started-go-live-checklist.md
