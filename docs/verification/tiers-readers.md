# Readers of the three sizes (lean / standard / ambitious)

A list only; nothing is deleted. Sizes start only when step 1's payment
is in `claude/w-old-pool-join`, from there, as one unit on its own branch.
Line numbers move with that base: search by name. "proof" names the tests
that mention the reader today (found by name search, not run for this
list); "new" means write one first. Lines are those of this branch merged
with `claude/w-payment-door` at 0da51de2 or newer (read locally).
`M` = `packages/marketing/src/marketing/services`, `C` =
`packages/contract/src`, `A` = `apps/web/src`.

"Ordered" below means: the ordered service and its package, priced by
the price table. "Goes" means nothing replaces it.

## What decides money or work

- `signup/flow.ts:126,188,207`
  - decides: names offered; the chosen size's rows become the order
  - from now on: ordered
  - proof: signup `parts`, `door-list`, `pay-first`
- `signup/flow.ts:214-221`
  - decides: a job's price replaces the size's lines
  - from now on: ordered (the only price)
  - proof: signup `job-price`, `social-prices`
- `signup/flow.ts:93,103`
  - decides: an order with no service is not charged without a price table
  - from now on: goes: every order names its service
  - proof: signup `unset-price`
- `signup/flow.ts:250`, `list-door.ts:13`
  - decides: the services of a size, read by the list door
  - from now on: the ordered service
  - proof: signup `door-list`, `door-roads`
- `signup/order.ts:26,43-51`
  - decides: reads a recommendation row into order lines
  - from now on: goes
  - proof: signup `job-price`, `monthly`
- `signup/tiers.ts:21-35`, `host-prod/signup.ts:54`
  - decides: the sizes come from the latest recommendation
  - from now on: goes
  - proof: signup `door-list`, `free-order-waits`
- `A/app/checkout/[client]/page.tsx:61,113,120`
  - decides: size buttons; order title
  - from now on: one button per ordered service; title is its name
  - proof: web `pay-step`, e2e `signup`
- `A/app/checkout/[client]/actions.ts:11,16`
  - decides: posts the size to the flow
  - from now on: posts service and package
  - proof: web e2e `signup`, `journeys`
- `M/queue-input.ts:43`, `queue.ts:177-187`
  - decides: approving the recommendation needs a size or none
  - from now on: plain approval
  - proof: none names it: new
- `M/queue-document.ts:125-181`
  - decides: the chosen size rewrites the period budget
  - from now on: ordered: budget from the price table
  - proof: none names it: new
- `M/toolhost-recommend.ts:68-122,331-334`
  - decides: each size fits capacity and the client's sums
  - from now on: the same checks on the one plan
  - proof: marketing `as1-host`
- `M/toolhost-prices.ts:101-136`
  - decides: each size's pieces carry the fixed prices
  - from now on: the same check on the one plan
  - proof: marketing `held-price`, `review-held`
- `C/marketing-art-agency-recommendation.ts:109,251-278`
  - decides: three rows in order, cost never falls; the choice line
  - from now on: one plan; order checks go
  - proof: contract `held-service-line`
- `A/server/signup-world.ts:33-51`
  - decides: demo sizes under `MARKETING_SIGNUP_DEMO_TIERS`
  - from now on: goes
  - proof: web `card-fails`, e2e `signup`
- `host-prod/settings-list.ts:172`
  - decides: lists that switch
  - from now on: goes
  - proof: none names it: new

## Targets and measurement

- `C/marketing-targets.ts:104,131,134`
  - decides: one row set per size and the chosen one
  - from now on: one row set for the order
  - proof: contract `marketing-targets`
- `C/marketing-tools-targets.ts:23`
  - decides: the projection tool takes a size
  - from now on: goes (input)
  - proof: none names it: new
- `C/marketing-art-measurement-plan.ts:70`
  - decides: the plan names a size
  - from now on: goes (field)
  - proof: contract `marketing-art-measurement-plan`
- `M/toolhost-targets-project.ts:38,76`
  - decides: keeps rows per size
  - from now on: keeps one set
  - proof: none names it: new
- `M/toolhost-targets.ts:19,35`
  - decides: documents show the record's rows per size
  - from now on: same check, one set
  - proof: none names it: new
- `worker-service/figures-after.ts:24`
  - decides: reads the chosen size's rows
  - from now on: the one set
  - proof: worker `figures-post-job`
- `A/server/data/figures-load.ts:30`
  - decides: the same, for the figures page
  - from now on: the one set
  - proof: web `figures-compare`
- `pilot/page-phase1.ts:146`
  - decides: prints targets per size
  - from now on: the one set
  - proof: none names it: new

## Screens

- `A/app/client/plan/page.tsx:42,63,69`
  - decides: a card per size, the ordered one marked
  - from now on: the ordered services
  - proof: web `flags-off`, `client-words`
- `A/app/client/waiting/page.tsx:65-73,101`
  - decides: shows the sizes to choose
  - from now on: the plan to approve
  - proof: web `client-ar-latin`, `flags-off`
- `A/components/client/tiers.tsx:14,27`
  - decides: the size cards and choose form
  - from now on: goes
  - proof: goes with its page's test
- `A/app/client/actions.ts:184`
  - decides: sends the chosen size
  - from now on: goes
  - proof: web e2e `journeys`
- `A/server/data/mine-money.ts:29,40`, `money.ts:25-32`
  - decides: prices each size
  - from now on: prices the order's lines only
  - proof: web `home-every-order`, `ads-form`
- `A/server/data/costs.ts:85`
  - decides: costs read the `standard` row
  - from now on: the one plan
  - proof: none names it: new
- `A/server/data/mine-types.ts:36-37`
  - decides: the size type
  - from now on: goes
  - proof: type check
- `A/app/client/page.tsx:88`, `orders/page.tsx:86`
  - decides: order title from size
  - from now on: ordered service's name
  - proof: web `home-every-order`
- `A/components/client/home-hero.tsx:32`
  - decides: the same
  - from now on: ordered service's name
  - proof: web `home-every-order`
- `A/server/api-ports.ts:37`, `owner/build-core.ts:175,231`
  - decides: show `order.tier`
  - from now on: service and package
  - proof: web `support-file`, `owner-waits`

## Test drivers

- `pilot/decisions.ts:14`, `driver.ts:163`, `enter.ts:67`
  - decides: script a size choice
  - from now on: goes
  - proof: pilot suite
- `e2e-agency/answers.ts:26`
  - decides: answers `standard`
  - from now on: goes
  - proof: e2e-agency suite
- `tests/journeys/world.ts:149` and journeys using it
  - decides: order `standard`
  - from now on: order by service
  - proof: root journeys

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

## Zero means "not set": keep every one of these refused

A price of 0 is never free. Only a practice order may stand at 0 (5ca).

- `signup/prices.ts` `marketingPriceOf`: 0, missing or not whole: null
- `signup/prices.ts` `marketingPriceTableOf`: drops a 0 row and a held
  row; `loadPriceTable`: unreadable file is an empty table
- `signup/pay-ask.ts`: no key or null price: `no-price`; 0 only when
  practice. A content order with no package has no key: keep refused
- `signup/flow.ts` `unsetTier`: goes with the sizes. Before deleting it,
  `unset-price` must show the ordered service is refused by `pay-ask`
- `signup/order.ts` `buildOrder`: net 0 or less is no order. The builder
  that replaces it must keep this
- `signup/flow.ts` (`free = grossFils === 0`), `signup/settle-free.ts`:
  work opens without payment at 0; reachable for practice only
- `signup/callback.ts`: no invoice at 0
- `signup/prices.ts` `marketingPriceShown`: a 0 is never shown. Its
  no-key branch counts table rows for a size order: that branch goes
- `engine/.../proposal-price.ts` `marketingFixedPriceFils` and
  `marketingPriceHeld`: 0 or held is `no-price` unless practice
- `M/billing.ts` `ask`: a held item or a total of 0 is not charged
- `M/toolhost-prices.ts`: a held service must read "price not set yet"
- `engine/.../expectation.ts`: "Its price is nothing."
- `marketing/owner-terms-gate.ts`: a 0 row counts as not set
- `A/server/signup-world.ts`: the live table is read through
  `marketingPriceOf`; the demo tiers must not be a second price source

## Order of the work

Each step ends with its tests and the type check of every package.

1. New tests first: order of a service priced by the table; unset price
   refused; 0 only for practice.
2. `signup`: build the order from service and package; `choose` takes
   them; delete `tiers.ts`, `tierNames`, `unsetTier`, the list door's
   size rows.
3. Order field `tier` becomes `kind`: `study` goes, `change` stays; an old
   size is shown as history and never priced (`pay-period.ts`,
   `replace.ts`, checkout). `revisions.ts` and `meter-position.ts` are the
   payment side's.
4. Web: checkout and its action, plan, waiting, size cards, money readers,
   order titles; demo tiers and the settings row.
5. Recommendation: one plan and a plain approval; budget from the price
   table; `plan.approve`, `approvePlan`; old-ways rows for the three sizes.
6. Targets and measurement: one row set, contract first, then tools,
   figures, pilot page.
7. Test drivers: pilot (`kit.ts` answers `standard`, `enter-pay.ts` writes
   it), e2e-agency, road, journeys.
8. `skills/` and `evals/` stay as they are; check that no code reads a
   size shape there, `skills/document-shapes/` first.
