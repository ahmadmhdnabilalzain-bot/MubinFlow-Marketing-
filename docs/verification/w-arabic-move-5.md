# W-ARABIC-MOVE n=5: live run, 2026-12-21

Groups moved out of code into the gated client store (LEDGER 4me).
Files: `org/client-arabic/groups/<group>.json`, registered in
`packages/contract/src/marketing-client-groups.ts`.

## Gate result (tools tier, then the seat tier on the session)

| group | lines | seat verdict | rounds in last record |
|---|---|---|---|
| cities | 8 | approved | 1 |
| occasions | 12 | approved | 1 |
| print-labels | 50 | approved | 1 |
| invoice | 16 | approved | 1 |
| terms-plain | 11 | approved | 1 |
| email-footer | 1 | approved | 1 |
| service-names | 1 | approved | 1 |
| brand-guide | 114 | approved | 1 |
| logo-guide | 41 | approved | 1 |
| app-start-ads | 50 | approved | 1 |
| app-start-social | 41 | approved | 1 |
| app-study | 25 | approved | 1 |
| app-setup | 4 | approved | 1 |
| app-finish | 4 | approved | 1 |
| app-orders | 1 | approved | 1 |
| sectors | 151 | held | 3 |

Fifteen groups are in `gated.json`. `sectors` (151 sector names) is
filed and held: the writer and the editor accept its lines, but the tools
tier shows about 45 findings that are loanword spellings (بيتزا, برجر,
سوبرماركت) and dialect misreads of short business names; each needs a
cleared entry with a reason, which the lead decides (see the report).
A client reads the English for sector names until then.

The gate found one real fault in an app message: `signup.terms.change_1`
read "change order" where the English says "paid new order". The line
is fixed in `apps/web/src/messages/ar.json`, its markers in
`packages/signup/src/terms-plain.ts`, and the part `signup.terms` is
gated again (record refreshed).

## Live scenario (real modules, real store)

Run with `tsx` over the real packages after `arabic-gate gated`:

```
sector cafe (held, English): Café
city dubai: دبي
occasion flag-day: يوم العلم
label total: {"en":"Total","ar":"الإجمالي"}
footer: {"en":"Unsubscribe","ar":"إلغاء الاشتراك"}
app-start-ads title: {"en":"Manage my paid ads","ar":"إدارة إعلاناتي المدفوعة"}
sectors.cafe (not gated): {"en":"Café","ar":"Café"}
```

A group with no passing record reads its English in the Arabic place
(`packages/contract/tests/marketing-client-w5.test.ts`).

## Spend

The gate's seat tier runs on the session (no API key, 4us). Metered by
`tools/lib/usage.mjs` in the job INT-arabic-gate: 242 calls with a cost,
USD 19.65 (Sonnet 5.5 writer and editor 10.06; the second check 9.59).
