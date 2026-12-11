# Addition (LEDGER 4dw): inquiry, estimate, pay first, change orders

Lead's message to SV3, 2026-12-11. Applies to website, logo and
profile. Billing facts read 2026-12-11 from `packages/marketing/src/
marketing/services/billing*.ts`, `packages/engine/src/marketing/
billing-rules.ts`, `packages/pay-stripe/README.md`.

## 1. The flow, as route steps (step 0 before `service-plan`)

1. **Inquiry** (client, screen `recommendation` offers a route): a
   short brief, chosen colours, optional reference links (read by
   Firecrawl, as data). Stored as the first part of `client-brief`
   (a new `inquiry` section, no new artifact). Nothing is paid.
2. **Automatic estimate**: the Costing Analyst builds the sheet from
   the inquiry's scope variables (route files, "Costed"); price =
   total x 5, rounded up to AED 10, plus the sold rounds as their own
   line. Shown as `service-plan` in counts, never cost or multiplier
   (4bh). An inquiry too thin to count (no page count, no usage list)
   gets questions first, not a guess [judgment].
3. **Pay in full in advance**: the client owner approves the plan and
   pays through the existing path (Stripe Checkout, hosted page, no
   card number in the product: `packages/pay-stripe/README.md`).
   **No work starts until the charge has succeeded**; the route stays
   at level 0 for paid work until then (agents may only read and draft
   the estimate). Host access (`host-access-flow.md`) is requested
   only after payment, so no one grants access for a job not paid.
4. **Beyond the estimate**: a `change-order` (kept in every route),
   costed and x 5 the same way, shown to the client; a second charge
   by the same path; work on it starts when it succeeds.
5. **Refunds**: the existing rules, unchanged: the operator's alone,
   never above what is left of the charge, with a reason and a credit
   note (`billing-refund.ts`). Whether unused rounds or a cancelled
   route are refundable is a policy for the owner [judgment]: lean,
   refund the part not yet worked, by the operator, with the work
   done kept by us.

## 2. What billing does today (so the change is small)

- One path takes money: `marketingTake` (`billing-charge.ts`): claim a
  pending charge under a key of client, period and attempt, call the
  provider with the same key, bind in force once it says yes. A charge
  is `for` a plan approval or a top-up (`approvalOf`).
- `billing.ts` offers plan and top-up entry points; `billing-events.ts`
  handles provider call-backs; `billing-claim.ts` settles stale
  claims; `billing-renewal.ts` is the monthly renewal notice;
  `billing-invoice.ts` makes the invoice from the engine's split;
  `billing-refund.ts` refunds (operator only).
- Rules sit in the engine, not in billing: `billing-rules.ts`
  (`marketingPlanInForce`, `marketingChargeCounts`,
  `marketingClaimVerdict`, `marketingEventEffect`).
- The product charges a monthly plan and a content budget. A service
  order is a **one-off charge for a route**, which does not exist.

## 3. Billing files the build would change

- `packages/contract/src/` `[unread]`: the `MarketingCharge.for` union
  gains a third kind, `service` (route, plan reference, order id; the
  change order is a second `service` charge pointing at the first); a
  `ServiceOrder` record (route, state: inquiry, estimated, paid,
  working, delivered, closed, refunded; the plan and change-order
  references; the paid amount). Some of this folder is generated from
  `org/` (`npm run gen:org`); hand-written parts edited by hand.
- `packages/marketing/src/marketing/services/billing-charge.ts`: the
  `approvalOf` and `bind` code takes the `service` kind; the claim key
  becomes client, order and attempt (no period).
- `billing.ts`: new entry points `marketingOrderService` (pay the
  estimate) and `marketingOrderChange` (pay a change order), beside
  plan and top-up; they use `marketingTake` and add no money logic.
- `billing-types.ts`: new refusal codes (`no-estimate`,
  `estimate-changed`, `order-not-open`).
- `billing-events.ts`: a call-back on a `service` charge marks the
  order paid and starts the route; a failed charge leaves it unpaid.
- `billing-refund.ts`: the refund of a `service` charge updates the
  order state; the room rule is unchanged (`marketingRefundRoom`).
- `billing-invoice.ts`: unchanged in logic; the invoice line text is
  a count of pieces, not a cost (4bh) [check the contract's invoice
  shape].
- `billing-renewal.ts`, `billing-claim.ts`: not changed, except that
  claim settling must accept the new key shape.
- `input.ts` (same folder): the Zod inputs for the two entry points.
- `packages/engine/src/marketing/billing-rules.ts`: a rule that a
  service order is in force only once its charge succeeded (the
  analogue of `marketingPlanInForce`), and the amount-equals-estimate
  check (`amount-mismatch` already exists as a code). Tests:
  `packages/engine/tests/marketing/billing-rules.test.ts`,
  `packages/marketing/tests/marketing/services/billing*.test.ts`
  (four files).
- `packages/pay-stripe`: no change; it takes an amount and a key.
- `org/`: `service-plan` row needs an approval that is also a payment
  (`clientApproval: always`, release by person); `org/product.json`
  gains a pay step on the `plan` screen for routes; new action class
  `pay-for-service` (client person, every level, kind `paid`) in
  `org/release-policy/managing-director.json` or `account-manager.json`
  [judgment: the class names who prepares, the client owner pays];
  `spend-above-client-budget` is about ad budget and is not reused.

## 4. Costing pack and artifacts

- `skills/costing-analyst/`: a playbook "estimate from an inquiry"
  (scope variables from thin input, the question list, when to refuse
  to estimate); the sheet template gains an "order" header (route,
  rounds sold, apart lines); a variance rule: work that trends past
  the estimate triggers a change order before it is done, never after.
- `service-plan` gets fields: inquiry reference, sheet date and AED
  rate date, price, paid on, order id, rounds sold and used.
- `service-update` shows rounds used and left, in counts.
- Risk to name in the plan: an estimate is a price the client has
  paid; a sheet error is ours to bear. Keep the 90% pass allowance
  and best-model rules (4de, 4db) so it holds.

## 5. Integrations keys (Shopify and the like)

Same secure form, same Secrets port, a second purpose
`site-integration` (host access keeps `site-host`). One grant per
integration, scoped: for Shopify a custom app's Admin API token with
the named access scopes only (the plan lists them: products, themes,
content as needed), never the owner login; for other tools the
narrowest key or role they offer (WD2 lists them). Rules as host
access: never in chat, email or notes; the agent never reads the
value; a read-only probe records scope, not value; the hand-over lists
what to remove (uninstall the custom app, delete the key) and the
agent checks it fails; the sealed value is deleted at removal or 30
days after hand-over. Writes to a live store (products, themes,
settings) are live changes: client owner releases, as
`publish-page-or-site-change` and `change-consent-forms-redirects-
schema` do now; new class `use-integration-write` follows the host
write class (`host-access-flow.md` s5). Payment settings and prices
remain "Never" for the web developer (`skills/web-developer/SKILL.md`).
Files: the same form, Secrets and adapter package as host access
(`build-changes.md` s6), plus an integrations part of
`access-checklist` rows.
