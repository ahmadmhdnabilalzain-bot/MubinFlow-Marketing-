# Copy deliverable (`copy-deliverable`)

- Client: Dafaa Instalments (fictional)
- Version: v1, 2026-12-11
- Author: `copywriter`
- Status: in review
- Built from: `creative-brief` v1, `creative-direction` v1
- Reviews: `social-media-manager`: agree, 2026-12-11
- Sign-off: `creative-director`, Not known: date, set when the creative
  director signs off after review
- Client approval: Not known: Hind, head of product, requested with this
  deliverable;
  the reply is filed with the claims log
- Release: Not known: the client's authorised user releases after
  sign-off, at level 1

## Brief
- Job: instalment flow strings and store listing (playbook:
  instalment copy).
- Reader: a shopper at checkout deciding whether to split a payment.
- Awareness stage: product; they know the idea, are weighing the cost.
- Single action: choose the four-payment plan.
- Language and address: both; Arabic native; neutral forms and nouns
  for a mixed audience; the brand name stays in Latin.
- UTM: Not applicable: in-app strings.
- Names: strings `daf_*`, listing `daf_store_v1`.

## Voice of customer
- Phrases used: Not known: no user words yet; ask the client for ten
  support-chat phrases with dates.
- Gaps: tone rests on the founder's wish to be friendly.

## Assets

### daf_checkout_choice_en_v1
- Asset id: `daf_checkout_choice_en_v1`; Arabic twin
  `daf_checkout_choice_ar_v1`.
- Placement: checkout frame, plan card; limit 120 characters.
- Language: en.
- Headline: "Pay in 4" (8 of 24).
- Body: "4 payments of AED 250 over 6 weeks. No interest. Late fee AED 29
  per missed payment, up to 25% of your order." (111 of 120). Same size
  as the benefit line. Error: "We could not load your plan. Try again."
  Plural key `plan.left.one` "1 payment left", `.other` "{n} payments left".
- Arabic register, digits and route: ar "٤ دفعات..." is not used;
  Western digits for money; original, neutral address. ar: "4 دفعات من
  250 درهماً خلال 6 أسابيع. بدون فوائد. رسوم تأخير 29 درهماً عن كل دفعة
  فائتة، بحد أقصى 25% من قيمة الطلب." Gloss as English. Every Arabic
  line is `[AU pending]` (4cx).
- Call to action: "Choose Pay in 4".
- Form text: Not applicable.
- Title and description: Not applicable.
- Variant: control.

### daf_remind_d3_en_v1
- Asset id: `daf_remind_d3_en_v1`; Arabic twin `daf_remind_d3_ar_v1`.
- Placement: push and email; limit 90 characters.
- Language: en.
- Headline: "A payment is due soon".
- Body: "AED 250 is due on 28 Jan. Pay in the app or change your card.
  After 28 Jan a late fee of AED 29 applies." No-shame test passed:
  the sentence is about the payment; the numbers are why it is kind.
  Missed: "Your payment of AED 250 due on 28 Jan did not go through. A fee
  of AED 29 now applies. Pay now, or tell us if you need more time."
- Arabic register, digits and route: Western digits; the brand `Dafaa`
  is isolated as a bidi run; original.
- Call to action: "Pay now".
- Form text: Not applicable.
- Title and description: Not applicable.
- Variant: control.

### daf_fail_card_en_v1
- Asset id: `daf_fail_card_en_v1`.
- Placement: payment-failed frame; limit 110 characters.
- Language: en.
- Headline: "Payment did not go through".
- Body: "Your card was declined, so AED 250 was not taken. Try another
  card. Nothing else has been charged."
- Arabic register, digits and route: ar written afresh; Western digits.
- Call to action: "Use another card".
- Form text: error key `fail.card.retry` "Try another card".
- Title and description: Not applicable.
- Variant: control.

### daf_store_v1
- Asset id: `daf_store_v1`.
- Placement: store listing short text, 30 words.
- Language: en.
- Headline: Not applicable.
- Body: "Split any order into 4 payments over 6 weeks. No interest. A
  late fee of AED 29 applies to each missed payment. A decision for
  every order." (31 words, trim "any").
- Arabic register, digits and route: ar written afresh.
- Call to action: "Get the app".
- Form text: Not applicable.
- Title and description: Not applicable.
- Variant: control.

## Attention case

The case is in the `creative-brief`; each row adds the hook as written.
Every Arabic hook below is `[AU pending]` (4cx).

- `daf_checkout_choice_en_v1`, `daf_checkout_choice_ar_v1`
  - Case of: `creative-brief` v1.
  - Hook as written: en "Pay in 4. No interest."; ar "ادفع على 4
    دفعات. بدون فوائد."
  - Changed from the brief's hook, and why: "no fees" removed because a
    late fee exists.
  - Proof: claims-log rows `no interest`.

## Claims log
| Claim | Type | Proof held | Status | Approver |
|---|---|---|---|---|
| no interest | finance | terms 12-10 | supported | Hind |
| late fee AED 29, cap 25% | finance | terms 12-10 | supported | Hind |
| no fees | finance | none; a late fee exists | removed | Hind, product |
| approved in 30 seconds | finance | none | removed | Hind, product |

### Claim checks
- no interest: product terms; 2026-12-10; confirmed; use.
- late fee AED 29, cap 25%: product terms; 2026-12-10; confirmed; use.
- no fees: terms list a late fee; 2026-12-11; unsupported; remove.
- approved in 30 seconds: no timing data; 2026-12-11; unsupported;
  remove; replaced by "a decision for every order".

## Policy and compliance
- Platform rules: store listings follow the store's own limits
  ([specs](../../platform-specs/SKILL.md)).
- Sector rules: instalment credit sits under the Central Bank's
  framework [S137]; finance claims go to
  [compliance](../../compliance/financial-promotion.md) in plain text.
- Client must hold: the licence line and licensed entity, the approver,
  and the fee wording signed off. No claim of compliance is made.

## Test plan
- Hypothesis: if the fee shows beside the benefit, fewer users abandon at the
  confirmation step, because the cost is known.
- Metric and source: plan-choice to confirmation rate, from the app's analytics;
  read weekly.

## Self-check
- Situation: blank brief; the default line was written and moved off
  for a reason from this client.
- Final pass (AI tells): none found; read against the list in English
  and Arabic, 2026-12-11.
- Pre-handoff checklist result: passed except the items in Open items.

## Open items
| Item | Owner | Due |
|---|---|---|
| Licence line and licensed entity | Hind, product | 2026-12-13 |
| Ten support-chat phrases with dates | Hind, product | 2026-12-13 |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `graphic-designer` | lay out to counts, directions and states | 2026-12-14 |
| `creative-director` | sign off or return | 2026-12-14 |
