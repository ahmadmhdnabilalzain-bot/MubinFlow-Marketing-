# U05 proofs: fault planted, failure seen, fault removed, pass seen

## 4br/4bq: a setting missing from the screen (comments removed)

File: `packages/contract/src/marketing-product-client.ts`. Test: `apps/web/tests/setup-screen.test.ts`.

- With the fault: exit 1
```
      Tests  no tests
 FAIL  tests/setup-screen.test.ts [ tests/setup-screen.test.ts ]
```
- Fault removed: exit 0

## 4br: free text on the screen (a textarea added to the choices)

File: `apps/web/src/app/client/setup/page.tsx`. Test: `apps/web/tests/setup-screen.test.ts`.

- With the fault: exit 1
```
      Tests  1 failed | 4 passed (5)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/setup-screen.test.ts > the set-up screen shows the settings as choices > has each of the five as radio choices, and no free text
AssertionError: expected '<div class="rise"><h1 class="text-2xl…' not to contain '<textarea'
```
- Fault removed: exit 0

## 4bm: Consider Arabic ticked by default

File: `apps/web/src/app/client/setup/page.tsx`. Test: `apps/web/tests/setup-screen.test.ts`.

- With the fault: exit 1
```
      Tests  1 failed | 4 passed (5)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/setup-screen.test.ts > the set-up screen shows the settings as choices > has Consider Arabic as an unticked box
AssertionError: expected { type: 'checkbox', …(4) } to not have property "checked"
```
- Fault removed: exit 0

## 4le(d)/4br: the questions page shows a form again (redirect removed)

File: `apps/web/src/app/client/questions/page.tsx`. Test: `apps/web/tests/setup-screen.test.ts`.

- With the fault: exit 1
```
      Tests  1 failed | 4 passed (5)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/setup-screen.test.ts > the questions page is no form (4br, 4le) > sends the client to the set-up screen
AssertionError: promise resolved "{ …(10) }" instead of rejecting
```
- Fault removed: exit 0

## 4h: expectation text not shown on the set-up page

File: `apps/web/src/app/client/setup/page.tsx`. Test: `apps/web/tests/setup-screen.test.ts`.

- With the fault: exit 1
```
      Tests  1 failed | 4 passed (5)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/setup-screen.test.ts > the set-up screen shows the settings as choices > shows the expectation text
AssertionError: expected '<div class="rise"><h1 class="text-2xl…' to contain 'Tick the kinds of content and enter t…'
```
- Fault removed: exit 0

## 4o: a checklist line missing from the screen items

File: `packages/contract/src/marketing-product-client.ts`. Test: `packages/contract/tests/marketing-art-access-checklist.test.ts`.

- With the fault: exit 1
```
      Tests  1 failed | 13 passed (14)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/marketing-art-access-checklist.test.ts > the set-up screen is the access checklist (4o) > shows one item for each line, no more and no fewer
AssertionError: expected [ 'advertising-accounts', …(7) ] to deeply equal [ 'advertising-accounts', …(8) ]
```
- Fault removed: exit 0

## 4o: a screen item that is not a checklist line (web page)

File: `packages/contract/src/marketing-product-client.ts`. Test: `apps/web/tests/setup-screen.test.ts`.

- With the fault: exit 1
```
      Tests  1 failed | 4 passed (5)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/setup-screen.test.ts > the set-up screen shows the settings as choices > lists one item for each line of the access checklist
AssertionError: expected [ 'advertising-accounts', …(8) ] to deeply equal [ 'advertising-accounts', …(7) ]
```
- Fault removed: exit 0

## 4bp: the host lets a re-asked question through

File: `packages/engine/src/marketing/brief-standing.ts`. Test: `packages/engine/tests/marketing/brief-routes.test.ts`.

- With the fault: exit 1
```
      Tests  4 failed | 55 passed (59)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/marketing/brief-routes.test.ts > the host refuses a question already answered (4bp) > refuses a field recorded from the site, profiles or licence
 FAIL  tests/marketing/brief-routes.test.ts > the host refuses a question already answered (4bp) > refuses a field the brief already holds
 FAIL  tests/marketing/brief-routes.test.ts > the host refuses a question already answered (4bp) > refuses a field set on the set-up screen
 FAIL  tests/marketing/brief-routes.test.ts > the host refuses a question already answered (4bp) > leaves a refused question out of the view
```
- Fault removed: exit 0

## 4bm: Arabic allowed with no ground

File: `packages/engine/src/marketing/brief-routes.ts`. Test: `packages/engine/tests/marketing/brief-routes.test.ts`.

- With the fault: exit 1
```
      Tests  1 failed | 58 passed (59)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/marketing/brief-routes.test.ts > Arabic content needs a recorded ground (4bm) > has none by default: English only
```
- Fault removed: exit 0

## 4bm: the plan takes Arabic with no ground

File: `packages/engine/src/marketing/brief-routes.ts`. Test: `packages/engine/tests/marketing/brief-routes.test.ts`.

- With the fault: exit 1
```
      Tests  1 failed | 58 passed (59)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/marketing/brief-routes.test.ts > Arabic content needs a recorded ground (4bm) > has none by default: English only
AssertionError: expected [ 'en', 'ar' ] to deeply equal [ 'en' ]
```
- Fault removed: exit 0

## 4h: expectation text no longer says it is an estimate

File: `packages/engine/src/marketing/expectation.ts`. Test: `packages/engine/tests/marketing/expectation.test.ts`.

- With the fault: exit 1
```
      Tests  1 failed | 17 passed (18)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/marketing/expectation.test.ts > the expectation text the set-up page shows (4h) > says it is an estimate and that the plan is final, both ways
AssertionError: expected 'Tick the kinds of content and enter t…' to match /estimate/
```
- Fault removed: exit 0


# Second round (saving, brief write path, plan)

## 4bq: the save drops the Arabic box

File: `packages/marketing/src/marketing/services/setup.ts`. Test: `packages/marketing/tests/marketing/services/setup.test.ts`.

- With the fault: exit 1
```
      Tests  1 failed | 7 passed (8)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/marketing/services/setup.test.ts > the set-up steps > keeps the five choices and the Arabic box, one at a time
AssertionError: expected { client: 'demo-bakery', …(6) } to match object { offers: 'no', …(4) }
```
- Fault removed: exit 0

## 4br: a choice accepts free text (offers is any string)

File: `packages/contract/src/marketing-product-client.ts`. Test: `packages/marketing/tests/marketing/services/setup.test.ts`.

- With the fault: exit 1
```
      Tests  1 failed | 7 passed (8)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/marketing/services/setup.test.ts > the set-up steps > refuses a choice that is free text
AssertionError: expected { ok: true, already: false } to match object { ok: false, code: 'bad-input' }
```
- Fault removed: exit 0

## 4bq: the page forgets what was saved

File: `apps/web/src/app/client/setup/page.tsx`. Test: `apps/web/tests/setup-screen.test.ts`.

- With the fault: exit 1
```
      Tests  1 failed | 5 passed (6)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/setup-screen.test.ts > the set-up screen shows the settings as choices > holds what was saved, and has a Save button
AssertionError: expected [ 'considerArabic=yes' ] to deeply equal [ 'considerArabic=yes', …(2) ]
```
- Fault removed: exit 0

## 4bp: the brief is not returned for a question on a recorded field

File: `packages/engine/src/marketing/brief-review.ts`. Test: `packages/engine/tests/marketing/brief-routes.test.ts`.

- With the fault: exit 1
```
      Tests  1 failed | 60 passed (61)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/marketing/brief-routes.test.ts > a brief that asks what was read is returned (4bp) > returns it when the field was read from the licence
AssertionError: expected [] to deeply equal [ 'recorded-question' ]
```
- Fault removed: exit 0

## 4bm: the plan uses Arabic with no ground

File: `packages/package-plan/src/plan.ts`. Test: `packages/package-plan/tests/plan.test.ts`.

- With the fault: exit 1
```
      Tests  1 failed | 17 passed (18)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/plan.test.ts > Arabic only on a recorded ground (4bm) > is English only with no ground
AssertionError: expected [ 'ar', 'en' ] to deeply equal [ 'en' ]
```
- Fault removed: exit 0

