# U04 live scenario, 16 Dec 2026

Real tool, two realistic site plans. No paid call.

## good-plan.md
```
plan ok
exit 0
```
## bad-plan.md
```
lab/gaps/U04/bad-plan.md: line 4: size 9000x9000 is not held by any ratio of the adapter
lab/gaps/U04/bad-plan.md: line 4: prompt holds 3 negative phrases, at most 2: word it positively
lab/gaps/U04/bad-plan.md: line 4: prompt asks for "man" inside the art
exit 1
```

## media_make through the real tool host (site-imagery-route.test.ts)
```
 ✓ tests/marketing/services/site-imagery-route.test.ts > the site picture route > names Nano Banana 3 for site imagery, studio as fallback 2ms
 ✓ tests/marketing/services/site-imagery-route.test.ts > the site picture route > names no other model on the site imagery row 0ms
 ✓ tests/marketing/services/site-imagery-route.test.ts > the site picture route > sends people to google and keeps the other needs 0ms
 ✓ tests/marketing/services/site-imagery-route.test.ts > media_make: a site picture plan is checked first (4jy) > refuses a prompt of negatives before any model call 48ms
 ✓ tests/marketing/services/site-imagery-route.test.ts > media_make: a site picture plan is checked first (4jy) > refuses a size no ratio holds before any model call 8ms
 ✓ tests/marketing/services/site-imagery-route.test.ts > media_make: a site picture plan is checked first (4jy) > makes a plan that passes the check 10ms
 ✓ tests/marketing/services/site-imagery-route.test.ts > media_make: a site picture > is made by google (Nano Banana 3) when it is connected 6ms
 ✓ tests/marketing/services/site-imagery-route.test.ts > media_make: a site picture > is made by google for people 6ms
 ✓ tests/marketing/services/site-imagery-route.test.ts > media_make: a site picture > falls back to the studio when google is off and the asset names the studio as its fallbackModel 9ms
 ✓ tests/marketing/services/site-imagery-route.test.ts > media_make: a site picture > makes on google, not the fallback, when it is connected and the asset names a fallbackModel 5ms
 ✓ tests/marketing/services/site-imagery-route.test.ts > media_make: a site picture > still refuses a fallbackModel that is not the route's 5ms
 ✓ tests/marketing/services/site-imagery-route.test.ts > media_make: a site picture > refuses in words naming both models when the plan does not allow the fallback 7ms
 ✓ tests/marketing/services/site-imagery-route.test.ts > media_make: a site picture > never uses the fallback when google is connected 5ms
 ✓ tests/marketing/services/site-imagery-route.test.ts > media_make: a site picture > does not fall back after a paid call failed 5ms
      Tests  14 passed (14)
```
