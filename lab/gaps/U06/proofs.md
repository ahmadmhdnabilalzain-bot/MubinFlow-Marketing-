# U06 proofs: planted faults

Each proof: the fault planted, the test run with its failure, the fault removed, the pass. Run 2026-12-16.


## 4bo (1) schema accepts prices to follow

Fault: tier schema takes pricesToFollow again and a line with no price.

```
packages/contract: npx vitest run tests/marketing-assessments.test.ts
     × shows no tier without its total and every line price (4bo) 7ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected '' to be 'body.tiers.1' // Object.is equality
      Tests  1 failed | 40 passed (41)
```
```
fault removed:
      Tests  41 passed (41)
```

## 4bo (2) a tier that cannot be priced is let through

Fault: marketingPriceCheck no longer refuses a fault in the cost (tier shown with no price check).

```
packages/marketing: npx vitest run tests/marketing/services/as1-host.test.ts
     × refuses a service whose cost is not in the table 37ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected '' to match /holds no work unknown-work for search/
      Tests  1 failed | 34 passed (35)
```
```
fault removed:
      Tests  35 passed (35)
```

## 4bn/4bh (1) how-made words no longer refused

Fault: MARKETING_MAKING_WORDS emptied.

```
packages/marketing: as1-host.test.ts
     × refuses a client document that says how many agents worked or what it cost the agency (4bn) 33ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected '' to match /says "Six agents worked"/
      Tests  1 failed | 34 passed (35)
```
```
apps/web: npx vitest run tests/client-words.test.ts
     × finds how it was made in Six agents worked on your plan 44ms
     × finds how it was made in Made by 5 agents worked in 3 runs 32ms
     × finds how it was made in This cost us AED 40 to make 1ms
     × finds how it was made in Our generation cost was low 0ms
     × finds how it was made in The machines took 12 minutes of machine time 0ms
     × finds how it was made in How many agents made this? 0ms
     × finds how it was made in عمل ستة وكلاء على خطتك 45ms
     × refuses a client document that says it, and not an internal one 1ms
     × catches a screen that does say it 9ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 9 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: the given combination of arguments (undefined and string) is invalid for this assertion. You can use an array, a map, an object, a set, a string, or a weakset instead of a string
TypeError: .toMatch() expects to receive a string, but got object
```
```
fault removed (both):
      Tests  35 passed (35)
      Tests  33 passed (33)
```

## 4bo (3) a plan is let through when the sizing cannot be read

Fault: overSized skips a tier whose sizing is unavailable.

```
packages/marketing: as1-host.test.ts
     × refuses a tier that cannot be priced, and shows no prices to follow (4bo) 28ms
     × is not available, naming the part, when a cost part is missing 20ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected 'not-ready: the standard tier cannot b…' to match /sizing is not available: the cost of …/
AssertionError: expected 'not-ready: the standard tier cannot b…' to match /sizing is not available.*agents/
      Tests  2 failed | 33 passed (35)
```
```
fault removed:
      Tests  35 passed (35)
```

## 4bn/4bh (2) a client screen says how the work was made

Fault: en.json me.home.lead reads 'Seven agents worked on your month with Seedance.'

```
apps/web: client-words.test.ts
     × the home screen carries no such word 48ms
     × me carries none in either language 2ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: home en: expected 'seedance' to be null
AssertionError: Seven agents worked on your month with Seedance.: expected 'seedance' to be null
      Tests  2 failed | 31 passed (33)
```
```
fault removed:
      Tests  33 passed (33)
```

## 4ba (1) copy and calendar pieces are not checked on submit

Fault: marketingRecommendCheck no longer calls the offers gate.

```
packages/marketing: as1-host.test.ts
     × refuses a calendar post that makes up an offer 12ms
     × refuses copy that makes up an offer 5ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
TypeError: .toMatch() expects to receive a string, but got undefined
TypeError: .toMatch() expects to receive a string, but got undefined
      Tests  2 failed | 33 passed (35)
```
```
fault removed:
      Tests  35 passed (35)
```

## 4ba (2) a client-entered offer is refused too

Fault: the gate ignores the client's offer record (offerOf returns nothing).

```
packages/marketing: as1-host.test.ts
     × takes an offer the client entered with its terms and end date 15ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected 'not-ready: the piece "Free delivery o…' to be undefined
      Tests  1 failed | 34 passed (35)
```
```
fault removed:
      Tests  35 passed (35)
```

## 4bn (3) the figures page passes an agent's how-made sentence

Fault: scrubForClient no longer drops a sentence with a how-made word.

```
apps/web: client.test.ts
     × drops a sentence that says how the work was made (4bn) 6ms
     × drops a sentence that names a provider or a tool (4bn) 1ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected 'Reach rose. Seven agents worked on th…' to be 'Reach rose. Visits held.' // Object.is equality
AssertionError: expected 'Reach rose. Films came from Seedance.…' to be 'Reach rose.' // Object.is equality
      Tests  2 failed | 8 passed (10)
```
```
fault removed:
      Tests  10 passed (10)
```

## 4bn (4) the shared words list is cut

Fault: marketingClientWordIn in the contract ignores the how-made list.

```
packages/contract: marketing-hidden-names.test.ts
     × finds how the work was made, and leaves marketing figures (4bn) 4ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: Six agents worked on it: expected null not to be null
      Tests  1 failed | 14 passed (15)
```
```
fault removed:
      Tests  15 passed (15)
```

## Live scenario (same day, 2026-12-16)

- `live-screens.ts` / `live-screens.txt`: the running app on a made-up
  client's run folder, signed in as its owner; 14 client routes in English
  and Arabic (home, waiting, questions, six set-up steps, plan with a
  stored quotation of three options and their total prices, orders,
  figures, a piece). Result: all 200, no how-made word, no model,
  provider or tool name. 
- `live-submit.ts` / `live-submit.txt`: `artifact_submit` of a content
  calendar on the real tool host. "50% off every loaf this week only!" and
  "Free delivery on orders over AED 100." are refused (not-ready); a post
  with no offer is stored as a draft.

Not paid for: no model call was made.
