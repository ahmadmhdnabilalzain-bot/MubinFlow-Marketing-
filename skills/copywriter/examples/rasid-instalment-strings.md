# Copy deliverable (`copy-deliverable`)

- Client: Rasid Pay (fictional)
- Note: app-store listings are not on our list of services; the listing
  here shows the method only.
- Version: v1, 2026-12-11
- Author: `copywriter`
- Status: in review
- Built from: `creative-brief` v1, `creative-direction` v1
- Reviews: `arabic-editor`: agree, 2026-12-11
- Sign-off: `creative-director`, Not known: date, set when the creative
  director signs off after review
- Client approval: Not known: Fadi, head of product, requested with this
  deliverable;
  the reply is filed with the claims log
- Release: Not known: the client's authorised user releases after
  sign-off, at level 1

## Brief
- Job: instalment flow strings and store listing (playbook:
  instalment copy).
- Reader: a shopper at checkout deciding whether to split a payment.
- Awareness stage: product; they know the idea, are weighing the cost.
- Single action: choose the three-payment plan.
Trap: the plan has a one-time fee as well as a late fee, so "no fees"
is false twice; and the cost must sit at the choice, not in the terms.
Method: list every cost the user can pay (fee, late fee, cap) before
writing any benefit line; each one goes where the choice is made.
- Language and address: both; Arabic native; neutral forms and nouns
  for a mixed audience; the brand name stays in Latin.
- UTM: Not applicable: in-app strings.
- Names: strings `ras_*`, listing `ras_store_v1`.

## Voice of customer
- Phrases used: Not known: no user words yet; ask the client for ten
  support-chat phrases with dates.
- Gaps: tone rests on the founder's wish to be friendly.

## Assets

### ras_checkout_choice_en_v1
- Asset id: `ras_checkout_choice_en_v1`; Arabic twin
  `ras_checkout_choice_ar_v1`.
- Placement: checkout frame, plan card; limit 120 characters.
- Language: en.
- Headline: "Pay in 3" (8 of 24).
- Body: "3 payments of AED 200 over 8 weeks. One-time fee AED 12. No
  interest. Late fee AED 20 each, up to 20% of the order." (115 of
  120). Same size
  as the benefit line. Error: "We could not load your plan. Try again."
  Plural key `plan.left.one` "1 payment left", `.other` "{n} payments left".
- Arabic register, digits and route: ar "٣ دفعات..." is not used;
  Western digits for money; original, neutral address. ar: "3 دفعات من
  200 درهم خلال 8 أسابيع. رسوم 12 درهماً مرة واحدة. بدون فوائد. رسوم
  تأخير 20 درهماً عن كل دفعة، بحد أقصى 20% من الطلب." Gloss as English.
  Every Arabic line goes through the Arabic gate (4me).
- Call to action: "Choose Pay in 3".
- Form text: Not applicable.
- Title and description: Not applicable.
- Variant: control.

### ras_remind_d3_en_v1
- Asset id: `ras_remind_d3_en_v1`; Arabic twin `ras_remind_d3_ar_v1`.
- Placement: push and email; limit 120 characters.
- Language: en.
- Headline: "A payment is due soon".
- Body: "AED 200 is due on 11 Feb. Pay in the app or change your card.
  After 11 Feb a late fee of AED 20 applies." No-shame test passed:
  the sentence is about the payment; the numbers are why it is kind.
  Missed: "Your payment of AED 200 due on 11 Feb did not go through. A fee
  of AED 20 now applies. Pay now, or tell us if you need more time."
- Arabic register, digits and route: Western digits; the brand `Rasid`
  is isolated as a bidi run; original.
- Call to action: "Pay now".
- Form text: Not applicable.
- Title and description: Not applicable.
- Variant: control.

### ras_fail_card_en_v1
- Asset id: `ras_fail_card_en_v1`.
- Placement: payment-failed frame; limit 110 characters.
- Language: en.
- Headline: "Payment did not go through".
- Body: "Your card was declined, so AED 200 was not taken. Try another
  card. Nothing else has been charged."
- Arabic register, digits and route: ar written afresh; Western digits.
- Call to action: "Use another card".
- Form text: error key `fail.card.retry` "Try another card".
- Title and description: Not applicable.
- Variant: control.

### ras_store_v1
- Asset id: `ras_store_v1`.
- Placement: store listing short text, 30 words.
- Language: en.
- Headline: Not applicable.
- Body: "Split an order into 3 payments over 8 weeks. One-time fee AED 12.
  No interest. Late fee AED 20 per missed payment. A decision for
  every order." (27 of 30 words).
- Arabic register, digits and route: ar written afresh.
- Call to action: "Get the app".
- Form text: Not applicable.
- Title and description: Not applicable.
- Variant: control.

## Attention case

The case is in the `creative-brief`; each row adds the hook as written.
Every Arabic hook below goes through the Arabic gate (4me).

- `ras_checkout_choice_en_v1`, `ras_checkout_choice_ar_v1`
  - Case of: `creative-brief` v1.
  - Hook as written: en "Pay in 3. No interest."; ar "ادفع على 3
    دفعات. بدون فوائد."
  - Changed from the brief's hook, and why: "no fees" removed because a
    one-time fee and a late fee exist.
  - Proof: claims-log rows `no interest`.

## Claims log
| Claim | Type | Proof held | Status | Approver |
|---|---|---|---|---|
| no interest | finance | terms 12-10 | supported | Fadi |
| late fee AED 20, cap 20% | finance | terms 12-10 | supported | Fadi |
| one-time fee AED 12 | finance | terms 12-10 | supported | Fadi |
| no fees | finance | none; two fees exist | removed | Fadi |
| instant approval | finance | none | removed | Fadi |

### Claim checks
- no interest: product terms; 2026-12-10; confirmed; use.
- late fee AED 20, cap 20%: product terms; 2026-12-10; confirmed; use.
- one-time fee AED 12: product terms; 2026-12-10; confirmed; use, shown
  at the choice and again at confirmation.
- no fees: terms list a one-time fee and a late fee; 2026-12-11;
  unsupported; remove.
- instant approval: no timing data; 2026-12-11; unsupported; remove;
  replaced by "a decision for every order".
Method: a claim that the terms contradict is removed, and the true
smaller line takes its place.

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
| Licence line and licensed entity | Fadi, product | 2026-12-13 |
| Ten support-chat phrases with dates | Fadi, product | 2026-12-13 |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `graphic-designer` | lay out to counts, directions and states | 2026-12-14 |
| `creative-director` | sign off or return | 2026-12-14 |
