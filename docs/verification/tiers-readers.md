# Readers of the three sizes (lean / standard / ambitious)

A list only; nothing is deleted. Lines are those of this branch merged
with `claude/w-payment-door` at 0da51de2 or newer (read locally).
`M` = `packages/marketing/src/marketing/services`, `C` =
`packages/contract/src`, `A` = `apps/web/src`.

"Ordered" below means: the ordered service and its package, priced by
the price table. "Goes" means nothing replaces it.

## What decides money or work

- `signup/flow.ts:126,188,207`
  - decides: names offered; the chosen size's rows become the order
  - from now on: ordered
- `signup/flow.ts:214-221`
  - decides: a job's price replaces the size's lines
  - from now on: ordered (the only price)
- `signup/flow.ts:93,103`
  - decides: an order with no service is not charged without a price table
  - from now on: goes: every order names its service
- `signup/flow.ts:250`, `list-door.ts:13`
  - decides: the services of a size, read by the list door
  - from now on: the ordered service
- `signup/order.ts:26,43-51`
  - decides: reads a recommendation row into order lines
  - from now on: goes
- `signup/tiers.ts:21-35`, `host-prod/signup.ts:54`
  - decides: the sizes come from the latest recommendation
  - from now on: goes
- `A/app/checkout/[client]/page.tsx:61,113,120`
  - decides: size buttons; order title
  - from now on: one button per ordered service; title is its name
- `A/app/checkout/[client]/actions.ts:11,16`
  - decides: posts the size to the flow
  - from now on: posts service and package
- `M/queue-input.ts:43`, `queue.ts:177-187`
  - decides: approving the recommendation needs a size or none
  - from now on: plain approval
- `M/queue-document.ts:125-181`
  - decides: the chosen size rewrites the period budget
  - from now on: ordered: budget from the price table
- `M/toolhost-recommend.ts:68-122,331-334`
  - decides: each size fits capacity and the client's sums
  - from now on: the same checks on the one plan
- `M/toolhost-prices.ts:101-136`
  - decides: each size's pieces carry the fixed prices
  - from now on: the same check on the one plan
- `C/marketing-art-agency-recommendation.ts:109,251-278`
  - decides: three rows in order, cost never falls; the choice line
  - from now on: one plan; order checks go
- `A/server/signup-world.ts:33-51`
  - decides: demo sizes under `MARKETING_SIGNUP_DEMO_TIERS`
  - from now on: goes
- `host-prod/settings-list.ts:172`
  - decides: lists that switch
  - from now on: goes

## Targets and measurement

- `C/marketing-targets.ts:104,131,134`
  - decides: one row set per size and the chosen one
  - from now on: one row set for the order
- `C/marketing-tools-targets.ts:23`
  - decides: the projection tool takes a size
  - from now on: goes (input)
- `C/marketing-art-measurement-plan.ts:70`
  - decides: the plan names a size
  - from now on: goes (field)
- `M/toolhost-targets-project.ts:38,76`
  - decides: keeps rows per size
  - from now on: keeps one set
- `M/toolhost-targets.ts:19,35`
  - decides: documents show the record's rows per size
  - from now on: same check, one set
- `worker-service/figures-after.ts:24`
  - decides: reads the chosen size's rows
  - from now on: the one set
- `A/server/data/figures-load.ts:30`
  - decides: the same, for the figures page
  - from now on: the one set
- `pilot/page-phase1.ts:146`
  - decides: prints targets per size
  - from now on: the one set

## Screens

- `A/app/client/plan/page.tsx:42,63,69`
  - decides: a card per size, the ordered one marked
  - from now on: the ordered services
- `A/app/client/waiting/page.tsx:65-73,101`
  - decides: shows the sizes to choose
  - from now on: the plan to approve
- `A/components/client/tiers.tsx:14,27`
  - decides: the size cards and choose form
  - from now on: goes
- `A/app/client/actions.ts:184`
  - decides: sends the chosen size
  - from now on: goes
- `A/server/data/mine-money.ts:29,40`, `money.ts:25-32`
  - decides: prices each size
  - from now on: prices the order's lines only
- `A/server/data/costs.ts:85`
  - decides: costs read the `standard` row
  - from now on: the one plan
- `A/server/data/mine-types.ts:36-37`
  - decides: the size type
  - from now on: goes
- `A/app/client/page.tsx:88`, `orders/page.tsx:86`
  - decides: order title from size
  - from now on: ordered service's name
- `A/components/client/home-hero.tsx:32`
  - decides: the same
  - from now on: ordered service's name
- `A/server/api-ports.ts:37`, `owner/build-core.ts:175,231`
  - decides: show `order.tier`
  - from now on: service and package

## Test drivers

- `pilot/decisions.ts:14`, `driver.ts:163`, `enter.ts:67`
  - decides: script a size choice
  - from now on: goes
- `e2e-agency/answers.ts:26`
  - decides: answers `standard`
  - from now on: goes
- `tests/journeys/world.ts:149` and journeys using it
  - decides: order `standard`
  - from now on: order by service

## Stays

- `order.tier` also marks the kinds `study` and `change`
  (`M/pay-period.ts:47`, `signup/replace.ts:15`, checkout page): a kind of
  order, not a size. It stays as a kind.
- `C/marketing-product-records.ts:184`: a general id field.
- Ad packages start / grow / everywhere and social 12 / 24.
- Unrelated uses of the word: model vendor tier, shader tiers, image
  sizes, site change "tier 2", mock-up `lean` angle.

## Packs, shapes and exams naming the three sizes

- `skills/marketing-analyst/templates/measurement-plan.md`
- `skills/account-manager/playbooks/recommend-after-assessment.md`
- `skills/document-shapes/measurement-plan.json`
- `skills/document-shapes/agency-recommendation.json`

Also naming a tier in the recommendation's packs and exams:

- `skills/account-manager`: template, `recommend-after-assessment`,
  `recommendation-checks`, the rimal example
- `skills/managing-director`: `signoff-recommendation`, the
  positioning example
- `skills/marketing-analyst`: `review-recommendation`, measurement plan
  playbook and example
- `evals/account-manager`, `evals/managing-director`,
  `evals/marketing-analyst`: rubrics and scenarios
