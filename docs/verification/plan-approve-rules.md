# Money rules of plan approval

A list only; nothing is deleted. Lines as in `tiers-readers.md`.

## Who calls it

- `plan.approve`: only `packages/pilot/src/enter.ts:98` (practice
  walk). No screen and no host route calls it.
- The paid path records the same row through
  `M/pay-period.ts` (`marketingRecordPlanPayment`), called at
  `packages/host-prod/src/order-machines.ts:155`.
- The `plan-approval` record must stay: the spend gate reads it
  (`M/pay-period.ts:18-41`).

## Rules and where each is held without it

| Rule (in `M/`) | Held without it at |
|---|---|
| owner only (`plan.ts:63`) | terms owner, `pay-period.ts` record |
| no money on a short list (`billing.ts:123`) | `signup/settle-free.ts` |
| sum is the one asked (`billing-charge.ts`) | `signup/callback.ts:40-42` |
| paid once (`billing-charge.ts` claim) | `signup/flow.ts`, `callback.ts` |
| paid only on success (`plan-settle.ts`) | `pay-period.ts` record checks |
| nothing to charge (`billing.ts:136`) | `signup/settle-free.ts` |
| shown documents unchanged | see the report to the lead |
| plan documents all named | see the report to the lead |
| period budget exists | see the report to the lead |
| switch lifted, releases made | see the report to the lead |
| card failure told to the client | see the report to the lead |

`topUp` and the billing events share `billing-charge.ts`; they are not
part of plan approval and are left as they are.
