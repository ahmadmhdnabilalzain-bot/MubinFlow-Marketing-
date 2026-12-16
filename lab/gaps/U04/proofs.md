# U04 proofs (16 Dec 2026)

## 4jw: planted fault: site-imagery row names GPT Image 2.6
```
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 9 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/marketing/services/site-imagery-route.test.ts > the site picture route > names Nano Banana 3 for site imagery, studio as fallback
AssertionError: expected { kind: 'picture', …(7) } to match object { provider: 'google', …(4) }
 FAIL  tests/marketing/services/site-imagery-route.test.ts > the site picture route > names no other model on the site imagery row
AssertionError: expected '{"kind":"picture","need":"site-imager…' not to match /gpt-image|openai/
 FAIL  tests/marketing/services/site-imagery-route.test.ts > media_make: a site picture plan is checked first (4jy) > makes a plan that passes the check
AssertionError: expected false to be true // Object.is equality
 FAIL  tests/marketing/services/site-imagery-route.test.ts > media_make: a site picture > is made by google (Nano Banana 3) when it is connected
AssertionError: expected false to be true // Object.is equality
 FAIL  tests/marketing/services/site-imagery-route.test.ts > media_make: a site picture > falls back to the studio when google is off and the asset names the studio as its fallbackModel
AssertionError: expected false to be true // Object.is equality
 FAIL  tests/marketing/services/site-imagery-route.test.ts > media_make: a site picture > makes on google, not the fallback, when it is connected and the asset names a fallbackModel
```

## 4jy: planted fault: the plan check is not called
```
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/marketing/services/site-imagery-route.test.ts > media_make: a site picture plan is checked first (4jy) > refuses a prompt of negatives before any model call
AssertionError: expected '' to match /^plan-refused: picture-plan-check/
 FAIL  tests/marketing/services/site-imagery-route.test.ts > media_make: a site picture plan is checked first (4jy) > refuses a size no ratio holds before any model call
AssertionError: expected '' to match /^plan-refused: picture-plan-check/
      Tests  2 failed | 12 passed (14)
```

## Faults removed: pass
```
      Tests  14 passed (14)
# pass 10
# fail 0
```
